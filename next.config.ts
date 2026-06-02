import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/*": ["./db/tables/**/*.json"],
  },
};

export default nextConfig;
