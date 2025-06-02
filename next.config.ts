import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';
// import routing from './src/i18n/routing'

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  images: {
    dangerouslyAllowSVG: true,
    remotePatterns: [
      { protocol: 'http', hostname: 'storage.yandexcloud.net' },
    ],
  },
};

export default withNextIntl(nextConfig);
