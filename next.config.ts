import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  trailingSlash: false,
  images: {
    dangerouslyAllowSVG: true,
    remotePatterns: [
      { protocol: 'https', hostname: 'storage.yandexcloud.net' },
      { protocol: 'http', hostname: 'storage.yandexcloud.net' },
    ],
  },
  async rewrites() {
    return [
      {
        source: '/:locale(ru|ky|en)/cleaning-companies/:pretty+/',
        destination: '/:locale/cleaning-companies?pretty=:pretty*',
      },
      {
        source: '/:locale(ru|ky|en)/cleaning-companies/:pretty+',
        destination: '/:locale/cleaning-companies?pretty=:pretty*',
      },
    ];
  }
};

export default withNextIntl(nextConfig);
