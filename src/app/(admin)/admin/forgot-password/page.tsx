import AdminSuspense from "@/components/admin/AdminSuspense";
import AuthCard from "@/components/admin/AuthCard";
import ForgotPasswordForm from "@/components/admin/ForgotPasswordForm";

async function ForgotPasswordPageContent({ searchParams }: PageProps<"/admin/forgot-password">) {
  const { expired } = await searchParams;

  return (
    <AuthCard title="Recupera password">
      <ForgotPasswordForm expired={expired === "1"} />
    </AuthCard>
  );
}

export default function ForgotPasswordPage(props: PageProps<"/admin/forgot-password">) {
  return (
    <AdminSuspense>
      <ForgotPasswordPageContent {...props} />
    </AdminSuspense>
  );
}
