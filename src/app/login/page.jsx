import { redirect } from "next/navigation";

export const metadata = {
  title: "Admin Dashboard | Panel PR",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  redirect("/admin");
}
