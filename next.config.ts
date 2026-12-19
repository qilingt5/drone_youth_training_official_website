import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: "/", destination: "/en", permanent: false }];
  },
  // The app reads these at runtime with fs, so serverless deployments must
  // bundle them with every server function.
  outputFileTracingIncludes: {
    "/**": ["./data/seed/**/*", "./data/translations/**/*", "./public/photos/*.jpg"],
  },
};

export default nextConfig;
