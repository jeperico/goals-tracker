import { OnboardingGate } from "@/features/onboarding/components/OnboardingShell";
import { ResumoView } from "@/features/onboarding/components/ResumoView";

export default function ResumoPage() {
  return (
    <OnboardingGate>
      <ResumoView />
    </OnboardingGate>
  );
}
