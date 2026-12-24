import { createClient } from "@supabase/supabase-js";
// SERVER ONLY. Uses the service-role key, which bypasses row security. Never import from client components.
export function supabaseService() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
}
