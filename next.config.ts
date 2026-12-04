import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  // Static FTP deploy: no Node/Postgres runtime on shared hosting.
};

export default nextConfig;
