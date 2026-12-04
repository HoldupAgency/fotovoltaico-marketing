import AdminSuspense from "@/components/admin/AdminSuspense";
import AuthCard from "@/components/admin/AuthCard";
import ResetPasswordForm from "@/components/admin/ResetPasswordForm";
import { requireAdmin } from "@/lib/admin/auth";

// Opened by /admin/auth/confirm with the session from the email link; also usable while signed in.
async function ResetPasswordPageContent() {
  const { email } = await requireAdmin();

  return (
    <AuthCard title="Nuova password">
      <p className="-mt-4 mb-6 text-xs text-background/50">{email}</p>
      <ResetPasswordForm />
    </AuthCard>
  );
}

export default function ResetPasswordPage() {
  return (
    <AdminSuspense>
      <ResetPasswordPageContent />
    </AdminSuspense>
  );
}
