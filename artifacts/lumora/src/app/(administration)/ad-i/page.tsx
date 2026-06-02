// @ts-ignore
const redirect = (url: string) => { if (typeof window !== "undefined") window.location.replace(url); };
import { getAdministrationContext } from "@/lib/administration/context";

export default async function AdministrationGatewayPage() {
  const ctx = await getAdministrationContext();
  redirect(ctx.allowedRoutes[0].href);
}
