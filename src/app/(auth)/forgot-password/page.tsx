import { ForgotPasswordForm } from "@/components/forms/auth-forms";
import { Logo } from "@/components/ui";

export const metadata = { title: "Reset password" };

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-screen p-3 md:p-6">
      <div className="mx-auto flex max-w-[1400px] flex-1 flex-col gap-8 rounded-[28px] bg-panel px-6 py-10 shadow-[0_12px_40px_rgba(19,20,58,.06)] md:px-12">
        <Logo />
        <main className="flex grow items-center justify-center">
          <ForgotPasswordForm />
        </main>
      </div>
    </div>
  );
}
