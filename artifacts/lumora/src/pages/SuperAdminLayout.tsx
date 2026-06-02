// @ts-nocheck
import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter, usePathname } from "@/lib/router-compat";
import { Switch, Route } from "wouter";
import { Loader2 } from "lucide-react";
import { SuperAdminSidebar } from "@/components/super-admin/sidebar";
import { SuperAdminHeader } from "@/components/super-admin/header";
import SuperAdminHomePage from "@/app/super-admin/page";
import SuperAdminTenantsPage from "@/app/super-admin/tenants/page";
import SuperAdminPlansPage from "@/app/super-admin/plans/page";
import SuperAdminPaymentProofsPage from "@/app/super-admin/payment-proofs/page";

export default function SuperAdminLayoutWrapper() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login?callbackUrl=/super-admin");
    }
    if (status === "authenticated" && session?.user?.role !== "super_admin") {
      router.replace("/unauthorized");
    }
  }, [status, session, router]);

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
      </div>
    );
  }

  if (!session || session.user?.role !== "super_admin") return null;

  const pageInfo = {
    "/super-admin": { title: "نظرة عامة على المنصة", description: "إحصائيات المستأجرين والاشتراكات والإيرادات" },
    "/super-admin/tenants": { title: "المستأجرون", description: "إدارة حسابات المستأجرين" },
    "/super-admin/plans": { title: "خطط الدفع", description: "إدارة خطط الاشتراك" },
    "/super-admin/payment-proofs": { title: "إثباتات الدفع", description: "مراجعة إثباتات الدفع" },
  }[pathname] ?? { title: "لوحة التحكم العامة" };

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50" dir="rtl">
      <SuperAdminSidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <SuperAdminHeader user={session.user} title={pageInfo.title} description={pageInfo.description} />
        <main className="flex-1 overflow-y-auto p-6">
          <Switch>
            <Route path="/super-admin" component={SuperAdminHomePage} />
            <Route path="/super-admin/tenants" component={SuperAdminTenantsPage} />
            <Route path="/super-admin/plans" component={SuperAdminPlansPage} />
            <Route path="/super-admin/payment-proofs" component={SuperAdminPaymentProofsPage} />
          </Switch>
        </main>
      </div>
    </div>
  );
}
