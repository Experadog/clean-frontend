"use client";

import { useRouter } from "@/i18n/routing";
import Cookies from "js-cookie";
import Image from "next/image";

type Props = {
  locale: "ru" | "ky" | "en";
  citySlug: string;
  categorySlug: string;
  title: string;
  icon: string;
};

export default function NotFoundQuickLink({ locale, citySlug, categorySlug, title, icon }: Props) {
  const router = useRouter();

  const onClick = () => {
    ["pref_service_id", "pref_service_slug", "pref_category_id", "pref_category_slug", "categoryId"]
      .forEach((k) => { try { Cookies.remove(k, { path: "/" }); } catch { } });

    try { Cookies.set("pref_category_slug", categorySlug, { path: "/", expires: 1 / 24 }); } catch { }

    document.cookie = `NEXT_LOCALE=${locale}; path=/; max-age=${60 * 60 * 24 * 365}`;

    router.replace(`/${locale}/cleaning-companies/${categorySlug}-v-gorode-${citySlug}`, { scroll: true });
  };

  return (
    <button
      onClick={onClick}
      className="flex items-center gap-3 bg-white rounded-lg shadow-sm border border-[#EAEAEA] px-5 py-4 hover:shadow-md transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A58E4]/30 w-full text-left"
      aria-label={title}
      type="button"
    >
      <span className="w-10 h-10 rounded-md bg-[#E7F1FF] flex items-center justify-center shrink-0">
        <Image src={icon} width={20} height={20} alt="" />
      </span>
      <span className="text-[#2C2738]">{title}</span>
      <span className="ml-auto text-[#0A58E4]" aria-hidden>
        <Image src="/404arrow-right.svg" alt="" width={24} height={24} className="w-6 h-6" />
      </span>
    </button>
  );
}