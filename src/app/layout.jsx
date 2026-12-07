import { Inter, Outfit } from "next/font/google";
import ThemeProvider from "@/components/ThemeProvider";
import { getPublicSiteSettings } from "@/lib/admin/site-settings";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next"

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

export async function generateMetadata() {
  const settings = await getPublicSiteSettings();

  return {
    metadataBase: new URL(getSiteUrl()),
    applicationName: settings.siteName,
    title: settings.browserTitle,
    description: settings.metaDescription,
    authors: [{ name: settings.siteName }],
    creator: settings.siteName,
    publisher: settings.siteName,
    category: "Digital PR and Google Knowledge Panels",
    alternates: { canonical: "/" },
    formatDetection: { telephone: false, address: false, email: false },
    icons: {
      icon: [{ url: "/favicon.ico" }],
      apple: [{ url: "/images/logo-icon.png" }],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-snippet": -1,
        "max-image-preview": "large",
        "max-video-preview": -1,
      },
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      title: settings.browserTitle,
      description: settings.metaDescription,
      url: "/",
      siteName: settings.siteName,
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: `${settings.siteName} — Google Knowledge Panels & Digital PR`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: settings.browserTitle,
      description: settings.metaDescription,
      images: ["/opengraph-image"],
    },
  };
}

export const viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafe" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0a14" },
  ],
};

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
