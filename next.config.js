// Uploaded media is served by the API, so next/image has to allow that host. In proxy
// mode NEXT_PUBLIC_API_URL is relative and the host comes from API_PROXY_TARGET.
const uploadPatterns = () => {
  const url = [process.env.NEXT_PUBLIC_API_URL, process.env.API_PROXY_TARGET, "http://localhost:5000"].find(
    (value) => /^https?:\/\//.test(value || ""),
  );
  const { protocol, hostname, port } = new URL(url);
  return [{ protocol: protocol.slice(0, -1), hostname, port, pathname: "/uploads/**" }];
};

// Security headers for every page. The API sets its own with helmet, which only works in
// Express. No Content-Security-Policy: the admin theme script is inline.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  // No other site may put these pages in a frame (clickjacking)
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    // Not the proxied API and uploads: helmet has already set theirs
    return [{ source: "/((?!api/v1/|uploads/).*)", headers: securityHeaders }];
  },
  // Without this, moving between pages can reuse a copy up to 30 seconds old in the browser
  experimental: { staleTimes: { dynamic: 0 } },
  async redirects() {
    // The login page used to live at /admin/login; keep old bookmarks working.
    return [{ source: "/admin/login", destination: "/login", permanent: false }];
  },
  async rewrites() {
    // Proxy /api/v1/* to the backend so auth cookies are first-party
    // (vercel.app is a public suffix, so cross-site cookies get blocked).
    const target = (process.env.API_PROXY_TARGET || "").replace(/\/+$/, "");
    if (!target) return [];
    return [
      { source: "/api/v1/:path*", destination: `${target}/api/v1/:path*` },
      // Uploaded media, so the admin panel can preview it through the same proxy
      { source: "/uploads/:path*", destination: `${target}/uploads/:path*` },
    ];
  },
  images: {
    // Swap/add your real image hosts here before launch.
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "placehold.co" },
      ...uploadPatterns(),
    ],
  },
};

module.exports = nextConfig;
