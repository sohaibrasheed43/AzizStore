/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { remotePatterns: [{ protocol: 'https', hostname: 'images.unsplash.com' }] },
  // only compile the icons/components actually used (big speed-up in dev)
  experimental: { optimizePackageImports: ['@phosphor-icons/react', 'framer-motion', 'recharts'] },
};
export default nextConfig;
