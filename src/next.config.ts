import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone',
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '8050',
        pathname: '/api/v1/canvas/images/**',
      },
    ],
  },
};

export default nextConfig;
