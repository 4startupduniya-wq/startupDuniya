/* =====================================================================
   USEFUL STARTUPS SYNC (optional). Shows what is stored in your usefulstartups Supabase project inside
   this site, live, with nothing to copy by hand. It stays OFF until url, anonKey and table are filled in.
   Use only the ANON (public) key, never the service_role key.
   ===================================================================== */
window.USEFUL = {
  url: "https://aetyxpngagqkhfwtbqhw.supabase.co",   // Project URL: check it in Supabase > Project Settings > API
  anonKey: "",        // paste the long "anon public" key here (Project Settings > API)
  table: "sheet_data",   // the table that holds the sheet rows (columns: tab, row_num, data)

  /* sheet_data keeps every sheet tab in one table. Left = directory on this site, right = value of the "tab" column.
     Remove a line you do not want synced. */
  tabs: { startups: "Startups" },
  tabColumn: "tab",
  jsonColumn: "data",   // the column that holds each row's fields as JSON

  /* Optional settings */
  mode: "merge",      // "merge" = Google Sheet + Supabase rows (Sheet wins when the same name is in both); "replace" = only Supabase
  filter: "",         // optional extra filter for Startups in Supabase format, e.g. "row_num=gt.1"
  orderBy: "row_num.asc",
  maxRows: 5000,
  cacheMinutes: 10,
  /* If the field names inside "data" differ from ours, map ours to theirs. Left = field on this site, right = key in data.
     Fields: name, tagline, description, sector, location, stage, funding, founded, website, linkedin, logo_url, tags, investors, founders, status
     Example: map: { name: "Company", location: "City" } */
  map: {}
};
