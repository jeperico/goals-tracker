import { AuthShell } from "@/features/auth/AuthShell";
import { ForgotPasswordForm } from "@/features/auth/forms";

export default function EsqueciSenhaPage() {
  return (
    <AuthShell
      title="Esqueceu a senha?"
      lede="Digite o e-mail da conta e enviamos um link para criar uma senha nova."
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
