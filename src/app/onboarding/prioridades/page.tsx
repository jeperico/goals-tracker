import { OnboardingGate } from "@/features/onboarding/components/OnboardingShell";
import { PrioridadesStep } from "@/features/onboarding/components/PrioridadesStep";

export default function PrioridadesPage() {
  return (
    <OnboardingGate>
      <PrioridadesStep />
    </OnboardingGate>
  );
}
