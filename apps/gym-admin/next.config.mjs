import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  outputFileTracingRoot: resolve(__dirname, '../..'),
  transpilePackages: ['@4fx/ui', '@4fx/brand', '@4fx/auth', '@4fx/db', '@4fx/payments'],
  experimental: {
    typedRoutes: true,
  },
};

export default nextConfig;
