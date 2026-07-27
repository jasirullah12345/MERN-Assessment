import { redirect } from "next/navigation";
import { getOptionalUser } from "@/server/auth/guard";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getOptionalUser();
  if (!session) redirect("/login?next=/dashboard");

  return (
    <div className="flex min-h-screen flex-col">
      <DashboardHeader
        userName={session.user.name}
        userEmail={session.user.email}
      />
      <main className="flex-1">{children}</main>
    </div>
  );
}
