import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Ramjan Ali Akash | Local SEO & AI Visibility Specialist",
    short_name: "Ramjan Ali Akash",
    description: "Local SEO and AI visibility for home service businesses.",
    start_url: "/",
    display: "browser",
    background_color: "#F2F3F0",
    theme_color: "#F2F3F0",
    icons: [{ src: "/favicon.png", sizes: "192x192", type: "image/png" }],
  };
}
