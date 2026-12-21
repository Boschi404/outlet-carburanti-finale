import { isAdminAuthenticated } from "@/lib/auth/admin-session";
import { AdminLoginForm } from "@/components/admin/admin-panel";
import { AdminPortal } from "@/components/admin/admin-portal";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      {authenticated ? <AdminPortal /> : <AdminLoginForm />}
    </main>
  );
}
