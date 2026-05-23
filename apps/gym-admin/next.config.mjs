/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@4fx/ui', '@4fx/brand', '@4fx/auth', '@4fx/db', '@4fx/payments'],
  experimental: {
    typedRoutes: true,
  },
};

export default nextConfig;
