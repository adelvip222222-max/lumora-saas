// @ts-ignore
const redirect = (url: string) => { if (typeof window !== "undefined") window.location.replace(url); };

export default function AdminPage() {
  redirect("/dashboard");
}
