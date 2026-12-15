import type { ReactNode } from "react";
import { OnboardingShell } from "@/features/onboarding/components/OnboardingShell";

export default function OnboardingLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <OnboardingShell>{children}</OnboardingShell>;
}
