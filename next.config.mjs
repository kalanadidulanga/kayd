/** @type {import('next').NextConfig} */
const nextConfig = {
  // Screenshots rarely change. Give a new one a new file name: the old copy is kept a month.
  images: { formats: ["image/avif", "image/webp"], minimumCacheTTL: 2678400 },
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
      { source: "/:dir(photos|experience|companies|work|email)/:file*.:ext(webp|png|jpg|svg)", headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }] },
    ];
  },
  // Every old public URL lands on its new home. Experience and Skills were
  // merged into About; projects moved from /experience to /work earlier.
  async redirects() {
    return [
      { source: "/experience", destination: "/about", permanent: true },
      { source: "/experience/:id", destination: "/work/:id", permanent: true },
      { source: "/skills", destination: "/about#skills", permanent: true },
      { source: "/educations", destination: "/about#education", permanent: true },
      { source: "/contributions", destination: "/about#contributions", permanent: true },
      // An old link Google still had on file.
      { source: "/index.html", destination: "/", permanent: true },
    ];
  },
};

export default nextConfig;
