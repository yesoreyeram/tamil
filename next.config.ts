import type { NextConfig } from "next";
const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: "/tamil",
  images: { unoptimized: true },
  devIndicators: false,
};
export default config;
