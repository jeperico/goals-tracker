import { OnboardingGate } from "@/features/onboarding/components/OnboardingShell";
import { RealidadeStep } from "@/features/onboarding/components/RealidadeStep";

export default function RealidadePage() {
  return (
    <OnboardingGate>
      <RealidadeStep />
    </OnboardingGate>
  );
}
