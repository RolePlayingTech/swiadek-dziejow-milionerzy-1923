import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=31536000; includeSubDomains",
  },
  {
    key: "Content-Security-Policy",
    value:
      "default-src 'self'; script-src 'self' 'unsafe-inline' https://app.mumro.io; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://swiadek-dziejow.pl https://app.mumro.io; media-src 'self' blob:; font-src 'self' data:; connect-src 'self' https://app.mumro.io; frame-ancestors 'self'; base-uri 'self'; form-action 'self';",
  },
];

const nextConfig: NextConfig = {
  basePath: "/milionerzy-1923",
  output: "standalone",
  poweredByHeader: false,
  images: {
    unoptimized: true,
  },
  async headers() {
    return [
      {
        source: "/",
        headers: securityHeaders,
      },
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
