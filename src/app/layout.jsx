import { Inter, Outfit } from "next/font/google";
import ThemeProvider from "@/components/ThemeProvider";
import { getPublicSiteSettings } from "@/lib/admin/site-settings";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next"

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export async function generateMetadata() {
  const settings = await getPublicSiteSettings();

  return {
    metadataBase: new URL("https://panelpr.com"),
    title: settings.browserTitle,
    description: settings.metaDescription,
    alternates: {
      canonical: "/",
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-snippet": -1,
        "max-image-preview": "large",
      },
    },
    openGraph: {
      type: "website",
      title: settings.browserTitle,
      description: settings.metaDescription,
      url: "https://panelpr.com/",
      siteName: settings.siteName,
    },
    twitter: {
      card: "summary_large_image",
      title: settings.browserTitle,
      description: settings.metaDescription,
    },
  };
}

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${outfit.variable} h-full`}
    >
      <body className="flex min-h-full flex-col">
        <ThemeProvider>{children}</ThemeProvider>
        <Analytics />
      </body>
    </html> 
  );
}
