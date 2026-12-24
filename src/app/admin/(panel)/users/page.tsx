import { requireOwner } from "@/lib/admin";
import { createAdminUser, toggleAdminUser, updateAdminRole } from "@/lib/admin-actions";
import { supabaseService } from "@/lib/supabase/admin";
import { ConfirmButton } from "@/components/ConfirmButton";
import { F, Notice, inputCls } from "@/components/AdminBits";

export const dynamic = "force-dynamic";

type AdminUserRow = { id: string; full_name: string; role: "owner" | "editor"; is_active: boolean; created_at: string };

export default async function AdminUsersPage({ searchParams }: { searchParams: Promise<{ saved?: string; err?: string }> }) {
  const sp = await searchParams;
  const { db, user } = await requireOwner();
  const hasServiceKey = !!process.env.SUPABASE_SERVICE_ROLE_KEY && !!process.env.NEXT_PUBLIC_SUPABASE_URL;

  const { data } = await db.from("admin_users").select("id,full_name,role,is_active,created_at").order("created_at");
  const rows = (data ?? []) as AdminUserRow[];

  const emails = new Map<string, string>();
  if (hasServiceKey) {
    try {
      const svc = supabaseService();
      const { data: listed } = await svc.auth.admin.listUsers({ perPage: 200 });
      (listed?.users ?? []).forEach((u) => {
        if (u.email) emails.set(u.id, u.email);
      });
    } catch {
      // Non-fatal: still display admin_users rows without emails
    }
  }

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="font-display text-3xl font-semibold">Admin Users</h1>
      <p className="mt-1 mb-5 text-sm text-slate-soft">Add staff accounts, change roles, or disable access. Only owners can open this page.</p>
      <Notice saved={sp.saved} err={sp.err} />

      <section className="mb-6 rounded-xl border border-line bg-white p-5">
        <h2 className="font-display text-lg font-semibold">+ Add a new admin user</h2>
        {!hasServiceKey ? (
          <p className="mt-2 rounded-lg bg-orange/10 p-3 text-sm text-orange-700">
            Creating accounts from the dashboard requires <code>SUPABASE_SERVICE_ROLE_KEY</code> in your environment variables. You can also run <code>scripts/create-admin.mjs</code> from your terminal.
          </p>
        ) : (
          <form action={createAdminUser} className="mt-4 grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <F label="Full name"><input name="full_name" required minLength={2} maxLength={80} placeholder="Example: Rajesh Verma" className={inputCls} /></F>
              <F label="Email"><input name="email" type="email" required placeholder="staff@example.com" className={inputCls} /></F>
              <F label="Temporary password" hint="Minimum 12 characters. Ask the user to change it later."><input name="password" type="password" required minLength={12} className={inputCls} /></F>
              <F label="Role" hint="Owners can change Website Settings, Import Sources & Admin Users.">
                <select name="role" defaultValue="editor" className={inputCls}>
                  <option value="editor">Editor</option>
                  <option value="owner">Owner</option>
                </select>
              </F>
            </div>
            <button className="h-11 w-fit rounded-full bg-orange px-7 font-semibold text-white hover:bg-orange-700">Create account</button>
          </form>
        )}
      </section>

      <ul className="grid gap-3">
        {rows.length === 0 && <li className="rounded-xl border border-dashed border-line bg-white p-8 text-center text-slate-soft">No admin users found.</li>}
        {rows.map((a) => {
          const isMe = a.id === user.id;
          return (
            <li key={a.id} className="rounded-xl border border-line bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold">
                    {a.full_name}
                    {isMe && <span className="ml-2 rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700">You</span>}
                    {!a.is_active && <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold uppercase text-slate-600">Disabled</span>}
                  </p>
                  <p className="text-xs text-slate-soft">
                    {emails.get(a.id) ? `${emails.get(a.id)} · ` : ""}
                    Role: <b className="text-navy">{a.role}</b> · Added {new Date(a.created_at).toLocaleDateString("en-IN")}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <form action={updateAdminRole} className="flex items-center gap-1.5">
                    <input type="hidden" name="id" value={a.id} />
                    <select name="role" defaultValue={a.role} disabled={isMe} className="h-9 rounded-lg border border-line bg-white px-2 text-xs">
                      <option value="editor">Editor</option>
                      <option value="owner">Owner</option>
                    </select>
                    <button disabled={isMe} className="h-9 rounded-lg border border-line px-3 text-xs font-semibold hover:border-navy disabled:opacity-40">Update role</button>
                  </form>
                  {!isMe && (
                    <form action={toggleAdminUser}>
                      <input type="hidden" name="id" value={a.id} />
                      <input type="hidden" name="on" value={a.is_active ? "0" : "1"} />
                      {a.is_active ? (
                        <ConfirmButton message={`Disable ${a.full_name}'s admin access?`} className="h-9 rounded-full border border-red-200 px-3 text-xs font-semibold text-red-600 hover:bg-red-50">
                          Disable
                        </ConfirmButton>
                      ) : (
                        <button className="h-9 rounded-full bg-navy px-3 text-xs font-semibold text-white">Enable</button>
                      )}
                    </form>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
