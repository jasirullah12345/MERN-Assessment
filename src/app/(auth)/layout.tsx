import { redirect } from "next/navigation";
import { getOptionalUser } from "@/server/auth/guard";
import { Wordmark } from "@/components/brand/Wordmark";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getOptionalUser();
  if (session) redirect("/dashboard");

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      {/* Left — brand panel */}
      <aside className="from-brand-700 via-brand-600 to-brand-500 relative hidden overflow-hidden bg-gradient-to-br lg:block">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-32 -left-32 h-[500px] w-[500px] rounded-full bg-white/10 blur-3xl"
        />
        <div
          aria-hidden
          className="bg-brand-300/30 pointer-events-none absolute -right-40 -bottom-40 h-[500px] w-[500px] rounded-full blur-3xl"
        />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <Wordmark className="text-white [&_span]:text-white" />
          <div>
            <p className="font-display max-w-md text-4xl leading-tight font-medium tracking-tight">
              &ldquo;Every good product starts with someone telling a
              friend.&rdquo;
            </p>
            <p className="mt-6 text-sm text-white/70">
              Loop turns those tellings into something you can track — and get
              rewarded for.
            </p>
          </div>
        </div>
      </aside>

      {/* Right — form */}
      <main className="relative flex flex-col">
        <header className="flex items-center justify-between px-6 py-5 lg:justify-end">
          <div className="lg:hidden">
            <Wordmark size="sm" />
          </div>
          <ThemeToggle />
        </header>
        <div className="flex flex-1 items-center justify-center px-6 pb-10">
          <div className="w-full max-w-sm">{children}</div>
        </div>
      </main>
    </div>
  );
}
