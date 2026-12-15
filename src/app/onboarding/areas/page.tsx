import { AreasStep } from "@/features/onboarding/components/AreasStep";
import { OnboardingGate } from "@/features/onboarding/components/OnboardingShell";

export default function AreasPage() {
  return (
    <OnboardingGate>
      <AreasStep />
    </OnboardingGate>
  );
}
