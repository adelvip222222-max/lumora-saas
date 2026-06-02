// @ts-nocheck
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "@/lib/router-compat";
import { Loader2 } from "lucide-react";
import DashboardPageContent from "@/app/dashboard/DashboardPageContent";

export default function DashboardRootPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
      </div>
    );
  }

  if (!session) return null;

  return <DashboardPageContent session={session} />;
}
