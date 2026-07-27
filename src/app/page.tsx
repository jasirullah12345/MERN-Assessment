import { redirect } from "next/navigation";
import { getOptionalUser } from "@/server/auth/guard";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { Hero } from "@/components/landing/Hero";
import { FeatureGrid } from "@/components/landing/FeatureGrid";
import { LandingFooter } from "@/components/landing/LandingFooter";

export default async function LandingPage() {
  const session = await getOptionalUser();
  if (session) redirect("/dashboard");

  return (
    <div className="flex min-h-screen flex-col">
      <LandingHeader />
      <main className="flex-1">
        <Hero />
        <FeatureGrid />
      </main>
      <LandingFooter />
    </div>
  );
}
