// Creates (or promotes) an admin account. Run ONCE per person from your own computer:
//   node --env-file=.env.local scripts/create-admin.mjs "Sachin Soni" sachin@example.com owner
// The password is typed at a hidden prompt, never stored in a file or shell history.
import { createClient } from "@supabase/supabase-js";
import readline from "node:readline";

const [name, email, role = "editor"] = process.argv.slice(2);
if (!name || !email || !["owner", "editor"].includes(role)) {
  console.error('Usage: node --env-file=.env.local scripts/create-admin.mjs "Full Name" email owner|editor'); process.exit(1);
}
const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) { console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local"); process.exit(1); }

const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
rl._writeToOutput = (s) => { if (s.includes("Password")) process.stdout.write(s); };
const password = await new Promise((r) => rl.question("Password (min 12 chars): ", r)); rl.close(); console.log();
if (password.length < 12) { console.error("Password too short."); process.exit(1); }

const sb = createClient(url, key, { auth: { persistSession: false } });
const { data, error } = await sb.auth.admin.createUser({ email, password, email_confirm: true });
if (error) { console.error("Could not create user:", error.message); process.exit(1); }
const { error: e2 } = await sb.from("admin_users").insert({ id: data.user.id, full_name: name, role });
if (e2) { console.error("User created but admin profile failed:", e2.message); process.exit(1); }
console.log(`Created ${role}: ${email}`);
