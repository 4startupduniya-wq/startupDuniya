/* =====================================================================
   USEFUL STARTUPS SYNC (optional). Shows the startups stored in your usefulstartups Supabase
   project inside the Startups directory of this site, live, with nothing to copy by hand.
   It stays OFF until url, anonKey and table are all filled in.
   Use only the ANON (public) key, never the service_role key.
   ===================================================================== */
window.USEFUL = {
  url: "https://aetyxpngagqkhfwtbqhw.supabase.co",            // e.g. "https://abcdxyz.supabase.co"   (Project URL of the usefulstartups project)
  anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFldHl4cG5nYWdxa2hmd3RicWh3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg1MjE3NjcsImV4cCI6MjEwNDA5Nzc2N30.esMsuBVcRfpYGwuDMWYiXeab_n-v_k96sVYrVLQBeGM",        // the long "anon public" key (Project Settings > API)
  table: "",          // name of the table that holds the startups, e.g. "startups"

  /* Optional settings */
  mode: "merge",      // "merge" = Google Sheet startups + Supabase startups (Sheet wins when the same name is in both)
                      // "replace" = show only the Supabase startups
  filter: "",         // optional row filter in Supabase format, e.g. "status=eq.published" or "approved=is.true"
  orderBy: "",        // optional, e.g. "name.asc"
  maxRows: 5000,      // safety limit
  cacheMinutes: 10,
  /* If your column names differ from ours, map ours to yours. Left side = field on this site, right side = column in Supabase.
     Fields: name, tagline, description, sector, location, stage, funding, founded, website, linkedin, logo_url, tags, investors, founders, status
     Example: map: { name: "company_name", logo_url: "logo", location: "city" }  */
  map: {}
};
