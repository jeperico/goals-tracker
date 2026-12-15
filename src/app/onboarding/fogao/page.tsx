import { FogaoStep } from "@/features/onboarding/components/FogaoStep";
import { OnboardingGate } from "@/features/onboarding/components/OnboardingShell";

export default function FogaoPage() {
  return (
    <OnboardingGate>
      <FogaoStep />
    </OnboardingGate>
  );
}
