import { ObjetivosStep } from "@/features/onboarding/components/ObjetivosStep";
import { OnboardingGate } from "@/features/onboarding/components/OnboardingShell";

export default function ObjetivosPage() {
  return (
    <OnboardingGate>
      <ObjetivosStep />
    </OnboardingGate>
  );
}
