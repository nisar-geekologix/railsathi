/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return [
      {
        source: "/api/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
        ],
      },
    ];
  },
  // Allow images from railradar API if needed
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "api.railradar.org" },
    ],
  },
};

export default nextConfig;
