"use client";

import { Eye, EyeOff, Info } from "lucide-react";
import {
  type InputHTMLAttributes,
  type ReactNode,
  useId,
  useState,
} from "react";

const inputClass =
  "h-12 w-full rounded-lg border border-line-strong bg-raised px-4 text-body placeholder:text-ink-muted focus:border-cobalt focus:outline-none aria-[invalid=true]:border-ink";

export function Field({
  label,
  hint,
  ...props
}: { label: string; hint?: string } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      <input
        id={id}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className={inputClass}
        {...props}
      />
      {hint && (
        <p id={`${id}-hint`} className="text-label text-ink-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

export function PasswordField({
  label,
  hint,
  ...props
}: { label: string; hint?: string } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className={`${inputClass} pr-12`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Ocultar senha" : "Mostrar senha"}
          aria-pressed={visible}
          className="absolute inset-y-0 right-1 my-auto grid size-10 place-items-center rounded-lg text-ink-muted transition-colors hover:bg-high hover:text-ink"
        >
          {visible ? (
            <EyeOff aria-hidden className="size-5" strokeWidth={2} />
          ) : (
            <Eye aria-hidden className="size-5" strokeWidth={2} />
          )}
        </button>
      </div>
      {hint && (
        <p id={`${id}-hint`} className="text-label text-ink-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

export function SubmitButton({
  pending,
  children,
}: {
  pending: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-cobalt px-7 font-semibold text-on-cobalt transition-colors enabled:hover:bg-cobalt-hover disabled:cursor-wait disabled:bg-high disabled:text-ink-muted"
    >
      {pending ? "Aguarde…" : children}
    </button>
  );
}

/** Mensagem de erro ou aviso do formulário (sem cor de alerta: azul e peso). */
export function FormMessage({
  children,
  tone = "info",
}: {
  children: ReactNode;
  tone?: "info" | "error";
}) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex gap-3 rounded-2xl p-4 ${tone === "error" ? "border border-ink bg-raised" : "bg-cobalt-soft"}`}
    >
      <Info
        aria-hidden
        className="mt-0.5 size-5 shrink-0 text-cobalt-text"
        strokeWidth={2}
      />
      <div className="font-medium">{children}</div>
    </div>
  );
}

/** Regras de senha iguais às configuradas no Supabase. */
export function passwordIssue(password: string): string | null {
  if (password.length < 8)
    return "A senha precisa ter pelo menos 8 caracteres.";
  if (!/[A-Za-zÀ-ÿ]/.test(password) || !/\d/.test(password)) {
    return "A senha precisa ter letras e números.";
  }
  return null;
}

/** Traduz os erros do Supabase Auth para mensagens claras. */
export function authErrorMessage(error: {
  code?: string;
  status?: number;
  message?: string;
}): string {
  const code = error.code ?? "";
  if (code === "invalid_credentials") return "E-mail ou senha incorretos.";
  if (code === "user_already_exists" || code === "email_exists") {
    return "Esse e-mail já tem conta. Entre ou recupere a senha.";
  }
  if (code === "weak_password") {
    return "Essa senha é fraca. Use pelo menos 8 caracteres, com letras e números.";
  }
  if (code === "same_password")
    return "A senha nova precisa ser diferente da atual.";
  if (code === "email_address_invalid" || code === "validation_failed") {
    return "Confira o e-mail digitado.";
  }
  if (code === "signup_disabled" || code === "email_provider_disabled") {
    return "Cadastros por e-mail estão fechados no momento.";
  }
  if (
    code === "over_request_rate_limit" ||
    code.endsWith("rate_limit") ||
    error.status === 429
  ) {
    return "Muitas tentativas. Tente de novo em alguns minutos.";
  }
  return "Não deu certo agora. Tente de novo em instantes.";
}
