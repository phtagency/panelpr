import { redirect } from "next/navigation";

export const metadata = { robots: { index: false, follow: false } };

export default function LegacyAdminAccessPage() {
  redirect("/admin/no-access");
}
