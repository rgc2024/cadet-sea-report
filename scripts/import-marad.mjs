#!/usr/bin/env node
/**
 * Upsert the MARAD vessel catalog (data/marad_fleet.json) into Supabase.
 *
 * Usage:
 *   NEXT_PUBLIC_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... \
 *     node scripts/import-marad.mjs [path/to/marad_fleet.json]
 *
 * Safe to rerun with a newer MARAD extract: vessels are matched by IMO number
 * (fallback: name + operator), existing rows are updated in place, and a
 * summary of added / updated / skipped / failed vessels is printed.
 */

import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!rawUrl || !serviceKey) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(1);
}
const url = rawUrl.replace(/\/(rest\/v1\/?|auth\/v1\/?)?\/*$/, "");
const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });

const jsonPath = process.argv[2] ?? "data/marad_fleet.json";
const payload = JSON.parse(readFileSync(jsonPath, "utf8"));
const importedAt = new Date().toISOString();
const US_FLAG = "United States";

const counts = { added: 0, updated: 0, skipped: 0, failed: 0 };
const failures = [];

function toRow(v) {
  return {
    imo_number: v.imo_number ?? null,
    name: v.vessel_name,
    flag: US_FLAG,
    ship_type: v.ship_type ?? null,
    year_built: v.year_built ?? null,
    gross_tonnage: v.gross_tons ?? null,
    deadweight: v.deadweight_tons ?? null,
    operator: v.operator ?? null,
    owner_manager: v.operator ?? null,
    build_location: v.build_location ?? null,
    document_of_compliance_holder: v.document_of_compliance_holder ?? null,
    msp: v.msp,
    tsp: v.tsp,
    visa: v.visa,
    vta: v.vta,
    msc_charter: v.msc_charter,
    jones_act_eligible: v.jones_act_eligible,
    militarily_useful: v.militarily_useful,
    source_file_name: payload.source_file_name ?? null,
    imported_at: importedAt,
    data_source: "marad_preloaded",
    data_last_updated: importedAt,
  };
}

async function findExisting(v) {
  if (v.imo_number) {
    const { data, error } = await supabase
      .from("ships")
      .select("id, data_source")
      .eq("imo_number", v.imo_number)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (data) return data;
  }
  const { data, error } = await supabase
    .from("ships")
    .select("id, data_source")
    .ilike("name", v.vessel_name)
    .ilike("operator", v.operator ?? "")
    .is("imo_number", null)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

for (const v of payload.vessels) {
  if (!v.vessel_name) {
    counts.skipped += 1;
    continue;
  }
  try {
    const existing = await findExisting(v);
    if (existing) {
      const { error } = await supabase.from("ships").update(toRow(v)).eq("id", existing.id);
      if (error) throw new Error(error.message);
      counts.updated += 1;
    } else {
      const { error } = await supabase.from("ships").insert(toRow(v));
      if (error) throw new Error(error.message);
      counts.added += 1;
    }
  } catch (err) {
    counts.failed += 1;
    failures.push({ vessel: v.vessel_name, imo: v.imo_number, error: String(err.message ?? err) });
  }
}

console.log(`MARAD import from ${jsonPath} (${payload.source_file_name}):`);
console.log(`  added:   ${counts.added}`);
console.log(`  updated: ${counts.updated}`);
console.log(`  skipped: ${counts.skipped}`);
console.log(`  failed:  ${counts.failed}`);
for (const f of failures) console.log(`  FAILED ${f.vessel} (IMO ${f.imo}): ${f.error}`);
process.exit(counts.failed > 0 ? 1 : 0);
