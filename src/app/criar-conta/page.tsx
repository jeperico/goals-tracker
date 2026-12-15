import { Suspense } from "react";
import { AuthShell } from "@/features/auth/AuthShell";
import { SignUpForm } from "@/features/auth/forms";

export default function CriarContaPage() {
  return (
    <AuthShell
      title="Crie a sua conta."
      lede="Só e-mail e senha. Os seus dados ficam visíveis só para você."
    >
      <Suspense>
        <SignUpForm />
      </Suspense>
    </AuthShell>
  );
}
