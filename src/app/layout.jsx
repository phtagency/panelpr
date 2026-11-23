import { Inter, Outfit } from "next/font/google";
import ThemeProvider from "@/components/ThemeProvider";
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

export const metadata = {
  metadataBase: new URL("https://panelpr.com"),
  title: "Panel PR | Google Knowledge Panel & Digital PR Agency",
  description:
    "Panel PR builds Google Knowledge Panels and places Digital PR in top-tier publications. 500+ Knowledge Panels delivered. Founded by Shovon Ahmed in 2024. Plans from $499.",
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
    title: "Panel PR | Google Knowledge Panel & Digital PR Agency",
    description:
      "Google Knowledge Panels and Digital PR placements in Forbes, Bloomberg, TechCrunch and more. 500+ panels delivered by founder Shovon Ahmed.",
    url: "https://panelpr.com/",
    siteName: "Panel PR",
  },
  twitter: {
    card: "summary_large_image",
    title: "Panel PR | Google Knowledge Panel & Digital PR Agency",
    description:
      "Google Knowledge Panels and Digital PR placements in Forbes, Bloomberg, TechCrunch and more. 500+ panels delivered.",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${outfit.variable} h-full`}
    >
      <Analytics>
      <body className="flex min-h-full flex-col">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
      </Analytics>
    </html> 
  );
}
