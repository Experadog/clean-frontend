import { createNavigation } from 'next-intl/navigation';
import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['ky', 'en', 'ru'],
  defaultLocale: 'ky',
  localeDetection: false,
});

export type Locale = (typeof routing.locales)[number]
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);