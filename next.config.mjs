/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false, // the WebGPU stage is a singleton; double-mounting it only doubles start-up cost
  poweredByHeader: false,
  devIndicators: false,
  agentRules: false, // next dev writes no files of its own into the project
  experimental: { agentUpgrade: false },
  turbopack: { root: import.meta.dirname },
  async headers() {
    return [
      {
        source: "/:folder(models|labels|emblems|stills)/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }],
      },
    ];
  },
};
export default nextConfig;
