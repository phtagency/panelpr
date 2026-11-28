export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/", "/api/"],
      },
    ],
    sitemap: "https://panelpr.com/sitemap.xml",
    host: "https://panelpr.com",
  };
}
