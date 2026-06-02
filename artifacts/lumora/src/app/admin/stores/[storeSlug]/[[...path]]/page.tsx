// @ts-ignore
const redirect = (url: string) => { if (typeof window !== "undefined") window.location.replace(url); };

interface Props {
  params: Promise<{
    storeSlug: string;
    path?: string[];
  }>;
}

export default async function AdminStoreAliasPage({ params }: Props) {
  const { storeSlug, path = [] } = await params;
  const suffix = path.length ? `/${path.join("/")}` : "";

  redirect(`/dashboard/stores/${storeSlug}${suffix}`);
}
