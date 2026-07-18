import { Suspense } from "react";
import { ConfirmSuccessContent } from "~/components/auth/confirm-success-content";

export default function ConfirmSuccessPage() {
  return (
    <Suspense>
      <ConfirmSuccessContent />
    </Suspense>
  );
}
