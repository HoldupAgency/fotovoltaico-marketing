import Link from "next/link";
import AdminSuspense from "@/components/admin/AdminSuspense";
import AuthCard from "@/components/admin/AuthCard";
import LoginForm from "@/components/admin/LoginForm";
import { FORGOT_PASSWORD_PATH } from "@/lib/admin/paths";

async function AdminLoginPageContent({ searchParams }: PageProps<"/admin/login">) {
  const { denied } = await searchParams;

  return (
    <AuthCard title="Accedi">
      <LoginForm denied={denied === "1"} />
      <Link href={FORGOT_PASSWORD_PATH} className="font-s-mono text-s-muted hover:text-accent mt-6 block text-[11px] tracking-[0.14em] uppercase transition-colors">
        Password dimenticata?
      </Link>
    </AuthCard>
  );
}

export default function AdminLoginPage(props: PageProps<"/admin/login">) {
  return (
    <AdminSuspense>
      <AdminLoginPageContent {...props} />
    </AdminSuspense>
  );
}
