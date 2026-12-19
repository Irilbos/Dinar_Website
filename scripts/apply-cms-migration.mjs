import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const token = process.env.SUPABASE_ACCESS_TOKEN;
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
if (!token || !supabaseUrl) {
  throw new Error("SUPABASE_ACCESS_TOKEN and NEXT_PUBLIC_SUPABASE_URL must be set in the local environment.");
}

const projectRef = new URL(supabaseUrl).hostname.split(".")[0];
const checkOnly = process.argv.includes("--check");
const statusOnly = process.argv.includes("--status");
const apply = process.argv.includes("--apply");
if ([checkOnly, statusOnly, apply].filter(Boolean).length !== 1) throw new Error("Pass --check, --status, or --apply.");

const query = checkOnly
  ? "select 1 as access_check"
  : statusOnly
    ? "select table_name as component from information_schema.views where table_schema = 'public' and table_name in ('published_cms_packages', 'published_cms_pricing') union all select 'replace_package_items' where to_regprocedure('public.replace_package_items(uuid,jsonb)') is not null union all select 'admin_profile_update_grant' where has_column_privilege('authenticated', 'public.admin_profiles', 'display_name', 'UPDATE') and has_column_privilege('authenticated', 'public.admin_profiles', 'username', 'UPDATE')"
  : await readFile(resolve(root, "supabase/migrations/20261219000000_public_cms_views.sql"), "utf8");
const response = await fetch(`https://api.supabase.com/v1/projects/${projectRef}/database/query`, {
  method: "POST",
  headers: {
    authorization: `Bearer ${token}`,
    "content-type": "application/json",
  },
  body: JSON.stringify({ query, ...(checkOnly || statusOnly ? { read_only: true } : {}) }),
});
const body = await response.text();
if (!response.ok) {
  throw new Error(`Supabase Management API rejected the ${checkOnly || statusOnly ? "read-only check" : "migration"} (${response.status}): ${body.slice(0, 1200)}`);
}
console.log(JSON.stringify({
  project_ref: projectRef,
  mode: checkOnly ? "read-only-access-check" : statusOnly ? "migration-status" : "migration-applied",
  status: response.status,
  response: body.slice(0, 1200),
}, null, 2));
