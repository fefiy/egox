/**
 * Restores the fictional demo data: `npm run reset-demo`.
 * Calls the reset_demo_data() database function with the service role key (server-only, never in the browser).
 * Run before a demo or interview to undo any changes made in the dashboard.
 */
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env");
}

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const { data, error } = await supabase.rpc("reset_demo_data");

if (error) {
  console.error(`Reset failed: ${error.message}`);
  process.exitCode = 1; // let pending handles close instead of exiting abruptly
} else {
  console.log("Demo data restored:", data);
}
