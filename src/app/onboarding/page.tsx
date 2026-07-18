import { OnboardingForm } from "~/components/onboarding/onboarding-form";

export default function OnboardingPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col justify-center p-6">
      <h1 className="mb-1 text-2xl font-bold tracking-tight text-foreground">
        Set up your startup
      </h1>
      <p className="mb-6 text-sm text-muted-foreground">
        Tell us what you&apos;re building and what success looks like —
        we&apos;ll turn it into a setup checklist.
      </p>
      <OnboardingForm />
    </main>
  );
}
