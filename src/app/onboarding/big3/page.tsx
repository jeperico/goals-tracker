import { Big3Step } from "@/features/onboarding/components/Big3Step";
import { OnboardingGate } from "@/features/onboarding/components/OnboardingShell";

export default function Big3Page() {
  return (
    <OnboardingGate>
      <Big3Step />
    </OnboardingGate>
  );
}
