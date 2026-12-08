import { MetadataRoute } from "next";
import { absUrl } from "@/lib/utils";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin", "/dashboard", "/login", "/register", "/create",
          "/forgot-password", "/reset-password", "/api/",
          "/dashboard/memorials", "/tree", "/archive",
        ],
      },
    ],
    sitemap: absUrl("/sitemap.xml"),
  };
}
