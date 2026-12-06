import { siteUrl } from "@/lib/catalog";
export default function robots() {
  return { rules: { userAgent:"*", allow:siteUrl ? "/" : undefined, disallow:siteUrl ? ["/admin","/api/"] : "/" }, sitemap:siteUrl ? `${siteUrl}/sitemap.xml` : undefined };
}
