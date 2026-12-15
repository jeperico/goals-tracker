"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { type FormEvent, useState } from "react";
import { getSupabase } from "@/lib/supabase/client";
import { safeNext } from "@/lib/supabase/env";
import {
  authErrorMessage,
  Field,
  FormMessage,
  PasswordField,
  passwordIssue,
  SubmitButton,
} from "./fields";

const linkClass =
  "font-semibold text-cobalt-text underline decoration-court underline-offset-4 hover:decoration-cobalt";

/** Navegação completa: o proxy vê o cookie novo e o app carrega do zero. */
function goTo(path: string) {
  window.location.assign(path);
}

export function SignInForm() {
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const linkError = params.get("erro") === "link";
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(
    linkError ? "O link expirou ou já foi usado. Peça outro." : null,
  );

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError(null);
    const { error: authError } = await getSupabase().auth.signInWithPassword({
      email: String(form.get("email") ?? "").trim(),
      password: String(form.get("password") ?? ""),
    });
    if (authError) {
      setError(authErrorMessage(authError));
      setPending(false);
      return;
    }
    goTo(next);
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      {error && <FormMessage tone="error">{error}</FormMessage>}
      <Field
        label="E-mail"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        required
      />
      <PasswordField
        label="Senha"
        name="password"
        autoComplete="current-password"
        required
      />
      <SubmitButton pending={pending}>Entrar</SubmitButton>
      <p className="flex flex-wrap justify-between gap-3 text-body">
        <Link
          href={`/criar-conta${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`}
          className={linkClass}
        >
          Criar conta
        </Link>
        <Link href="/esqueci-senha" className={linkClass}>
          Esqueci minha senha
        </Link>
      </p>
    </form>
  );
}

export function SignUpForm() {
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const confirm = String(form.get("confirm") ?? "");
    const issue = passwordIssue(password);
    if (!email) return setError("Digite o seu e-mail.");
    if (issue) return setError(issue);
    if (password !== confirm) return setError("As duas senhas não são iguais.");

    setPending(true);
    setError(null);
    const { data, error: authError } = await getSupabase().auth.signUp({
      email,
      password,
    });
    if (authError) {
      setError(authErrorMessage(authError));
      setPending(false);
      return;
    }
    if (data.session) {
      goTo(next);
      return;
    }
    // Só acontece se a confirmação de e-mail estiver ligada no Supabase.
    setNotice(
      "Conta criada. Confira o seu e-mail para confirmar e depois entre.",
    );
    setPending(false);
  }

  if (notice) return <FormMessage>{notice}</FormMessage>;

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      {error && <FormMessage tone="error">{error}</FormMessage>}
      <Field
        label="E-mail"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        required
      />
      <PasswordField
        label="Senha"
        name="password"
        autoComplete="new-password"
        hint="Pelo menos 8 caracteres, com letras e números."
        required
        minLength={8}
      />
      <PasswordField
        label="Repita a senha"
        name="confirm"
        autoComplete="new-password"
        required
      />
      <SubmitButton pending={pending}>Criar conta</SubmitButton>
      <p className="text-body text-ink-muted">
        Já tem conta?{" "}
        <Link href="/entrar" className={linkClass}>
          Entrar
        </Link>
      </p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(
      new FormData(event.currentTarget).get("email") ?? "",
    ).trim();
    if (!email) return setError("Digite o seu e-mail.");
    setPending(true);
    setError(null);
    const { error: authError } = await getSupabase().auth.resetPasswordForEmail(
      email,
      { redirectTo: `${window.location.origin}/auth/confirm?next=/nova-senha` },
    );
    setPending(false);
    // Mesma resposta exista ou não a conta; só o limite de envios é informado.
    if (authError?.status === 429) {
      setError(authErrorMessage(authError));
      return;
    }
    setSent(true);
  }

  if (sent) {
    return (
      <FormMessage>
        Se houver uma conta com esse e-mail, enviamos um link para criar uma
        senha nova. Ele vale por uma hora.
      </FormMessage>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      {error && <FormMessage tone="error">{error}</FormMessage>}
      <Field
        label="E-mail da conta"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        required
      />
      <SubmitButton pending={pending}>Enviar link</SubmitButton>
      <p className="text-body">
        <Link href="/entrar" className={linkClass}>
          Voltar para entrar
        </Link>
      </p>
    </form>
  );
}

export function NewPasswordForm() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    const confirm = String(form.get("confirm") ?? "");
    const issue = passwordIssue(password);
    if (issue) return setError(issue);
    if (password !== confirm) return setError("As duas senhas não são iguais.");
    setPending(true);
    setError(null);
    const { error: authError } = await getSupabase().auth.updateUser({
      password,
    });
    if (authError) {
      setError(authErrorMessage(authError));
      setPending(false);
      return;
    }
    goTo("/");
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      {error && <FormMessage tone="error">{error}</FormMessage>}
      <PasswordField
        label="Senha nova"
        name="password"
        autoComplete="new-password"
        hint="Pelo menos 8 caracteres, com letras e números."
        required
        minLength={8}
      />
      <PasswordField
        label="Repita a senha nova"
        name="confirm"
        autoComplete="new-password"
        required
      />
      <SubmitButton pending={pending}>Salvar senha</SubmitButton>
    </form>
  );
}
