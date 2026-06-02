---
name: Migration page wrappers pattern
description: Pattern for wrapping Next.js server-only pages as Vite/React client components.
---

## Pattern
All Next.js pages (app router, async server components) that call `auth()`, `connectToDatabase()`, or MongoDB must be wrapped in a client-side guard component in `src/pages/`.

## Template
```tsx
// @ts-nocheck
import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "@/lib/router-compat";
import { Loader2 } from "lucide-react";
import OriginalPage from "@/app/.../page";

export default function PageWrapper() {
  const { data: session, status } = useSession();
  const router = useRouter();
  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
  }, [status]);
  if (status === "loading") return <Loader2 .../>;
  if (!session) return null;
  return <OriginalPage params={Promise.resolve({ ...routeParams })} searchParams={Promise.resolve({})} />;
}
```

## Wrappers created
- `src/pages/HomePageWrapper.tsx` — fetches plans from action, renders HomeLanding
- `src/pages/DashboardRootPage.tsx` → `src/pages/DashboardPageContent.tsx`
- `src/pages/DashboardCreatePage.tsx`
- `src/pages/StoreAdminLayout.tsx` — renders AdminSidebar + route-matched page
- `src/pages/SuperAdminLayout.tsx`
- `src/pages/StoreFrontRouter.tsx` → StoreHomeFront

**Why:** Next.js app-router server components can't run in Vite browser bundle. Wrappers handle auth checks client-side and render original pages which are now safely in browser thanks to mongoose stubs.
