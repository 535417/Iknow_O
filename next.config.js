/** @type {import('next').NextConfig} */
const nextConfig = {
  // 启用严格模式
  reactStrictMode: true,
  
  // 图片优化
  images: {
    domains: ['localhost'],
    unoptimized: true,
  },
  
  // 环境变量
  env: {
    DATABASE_URL: process.env.DATABASE_URL,
  },
  
  // 实验性功能
  experimental: {
    // 启用服务器操作
    serverActions: true,
  },
  
  // Webpack 配置
  webpack: (config, { isServer }) => {
    // 修复 Prisma 客户端问题
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
      };
    }
    
    return config;
  },
  
  // 重定向
  async redirects() {
    return [
      {
        source: '/legend',
        destination: '/legend/',
        permanent: true,
      },
    ];
  },
  
  // 头部配置
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;