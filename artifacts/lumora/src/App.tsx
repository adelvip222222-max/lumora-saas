// @ts-nocheck
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { AuthProvider } from "@/providers/auth-provider";
import { LocaleProvider } from "@/providers/locale-provider";
import { CartProvider } from "@/providers/cart-provider";

// Pages
import LoginPage from "@/app/login/page";
import RegisterPage from "@/app/register/page";
import ForgotPasswordPage from "@/app/forgot-password/page";
import VerifyEmailPage from "@/app/verify-email/page";
import UnauthorizedPage from "@/app/unauthorized/page";

// Home
import HomePageWrapper from "@/pages/HomePageWrapper";

// Dashboard
import DashboardRootPage from "@/pages/DashboardRootPage";
import DashboardCreatePage from "@/pages/DashboardCreatePage";
import StoreAdminLayout from "@/pages/StoreAdminLayout";

// Super admin
import SuperAdminLayout from "@/pages/SuperAdminLayout";

// Store front
import StoreFrontRouter from "@/pages/StoreFrontRouter";

// Not found
import NotFoundPage from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomePageWrapper} />
      <Route path="/login" component={LoginPage} />
      <Route path="/register" component={RegisterPage} />
      <Route path="/forgot-password" component={ForgotPasswordPage} />
      <Route path="/verify-email" component={VerifyEmailPage} />
      <Route path="/unauthorized" component={UnauthorizedPage} />

      {/* Dashboard */}
      <Route path="/dashboard" component={DashboardRootPage} />
      <Route path="/dashboard/create" component={DashboardCreatePage} />
      <Route path="/dashboard/stores/:storeSlug/:rest*" component={StoreAdminLayout} />
      <Route path="/dashboard/stores/:storeSlug" component={StoreAdminLayout} />

      {/* Admin redirect */}
      <Route path="/admin" component={() => { window.location.replace("/dashboard"); return null; }} />
      <Route path="/admin/:rest*" component={() => { window.location.replace("/dashboard"); return null; }} />

      {/* Super Admin */}
      <Route path="/super-admin" component={SuperAdminLayout} />
      <Route path="/super-admin/:rest*" component={SuperAdminLayout} />

      {/* Store Front */}
      <Route path="/:storeSlug" component={StoreFrontRouter} />
      <Route path="/:storeSlug/:rest*" component={StoreFrontRouter} />

      <Route component={NotFoundPage} />
    </Switch>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <LocaleProvider>
          <CartProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <Router />
            </WouterRouter>
            <Toaster position="top-center" richColors />
          </CartProvider>
        </LocaleProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
