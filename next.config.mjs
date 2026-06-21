/** @type {import('next').NextConfig} */

const nextConfig = {
  publicRuntimeConfig: {
    NODE_ENV: process.env.NODE_ENV
  }
};

export default nextConfig;
