/** @type {import('next').NextConfig} */
const nextConfig = {
  // App router is default in Next.js 16
  experimental: {
    // Server Actions enabled by default
  },
  // Image domains for social media thumbnails
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "*.cdninstagram.com" },
      { protocol: "https", hostname: "scontent-*.cdninstagram.com" },
      { protocol: "https", hostname: "pbs.twimg.com" },
      { protocol: "https", hostname: "*.fbcdn.net" },
    ],
  },
};

export default nextConfig;
