import { Suspense } from "react";
import { AuthShell } from "@/features/auth/AuthShell";
import { SignInForm } from "@/features/auth/forms";

export default function EntrarPage() {
  return (
    <AuthShell
      title="Entre para planejar o seu ano."
      lede="Seu plano fica salvo na sua conta e aparece em qualquer aparelho."
    >
      <Suspense>
        <SignInForm />
      </Suspense>
    </AuthShell>
  );
}
