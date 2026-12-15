import { AuthShell } from "@/features/auth/AuthShell";
import { NewPasswordForm } from "@/features/auth/forms";

export default function NovaSenhaPage() {
  return (
    <AuthShell title="Crie uma senha nova.">
      <NewPasswordForm />
    </AuthShell>
  );
}
