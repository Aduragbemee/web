import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://aduragbemeesings.com";
  const routes = [
    "",
    "/music",
    "/videos",
    "/events",
    "/ministry",
    "/store",
    "/about",
    "/contact",
    "/bookings",
    "/listening-party",
    "/privacy",
    "/terms",
    "/cookies",
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.8,
  }));
}
