
import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8F6F1] px-4 py-12">
      <div className="w-full max-w-md">
        <p className="mb-8 text-center font-[family-name:var(--font-cormorant)] text-4xl tracking-[0.12em] text-[#382C27]">
          VESTRA
        </p>
        <SignUp
          fallbackRedirectUrl="/dashboard"
          signInUrl="/sign-in"
        />
      </div>
    </main>
  );
}
