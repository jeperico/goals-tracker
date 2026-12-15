import { OnboardingGate } from "@/features/onboarding/components/OnboardingShell";
import { RodaStep } from "@/features/onboarding/components/RodaStep";

export default function RodaPage() {
  return (
    <OnboardingGate>
      <RodaStep />
    </OnboardingGate>
  );
}
