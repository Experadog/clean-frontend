import NotFoundQuickLink from "@/components/NotFoundQuickLink/NotFoundQuickLink";
import { getLocale, getTranslations } from "next-intl/server";
import { cookies } from "next/headers";
import Link from "next/link";

const slugify = (s?: string) =>
  (s || "")
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

async function getCitySlug(): Promise<string> {
  const cookieStore = await cookies();
  const raw = cookieStore.get("selected_city")?.value;

  if (raw) {
    try {
      const parsed = JSON.parse(raw) as {
        slug?: string;
        name?: string;
        name_ru?: string;
        name_ky?: string;
        name_en?: string;
      };
      if (parsed.slug) return slugify(parsed.slug);
      const byName = parsed.name_ru || parsed.name_ky || parsed.name_en || parsed.name;
      if (byName) return slugify(byName);
    } catch { }
  }
  return "bishkek";
}

export default async function NotFound() {
  const t = await getTranslations();
  const locale = await getLocale();
  const homeHref = `/${locale}`;
  const citySlug = await getCitySlug();

  const quickLinks = [
    {
      title: t("404Cleaning"),
      icon: "/home_clean_icon.svg",
      slug: "uborka",
    },
    {
      title: t("404CarpetDryСleaning"),
      icon: "/carpet_icon.svg",
      slug: "khimchistka-kovrov",
    },
    {
      title: t("404FurnitureDryCleaning"),
      icon: "/sofa_icon.svg",
      slug: "khimchistka-mebeli",
    },
  ];

  return (
    <div className="bg-[#F6FAFF]">
      <div className="container min-h-[calc(100svh-80px)] justify-around mx-auto px-4 flex flex-col items-center tablet:mt-5">
        {/* верхний блок */}
        <div className="grid grid-cols-2 tablet:grid-cols-1 items-center">
          <h1
            className="text-[232px] tablet:text-center tablet:text-[180px] leading-none font-bold text-[#0A58E4] select-none"
            aria-label="404"
          >
            404
          </h1>

          <div className="flex flex-col gap-10 tablet:gap-5 items-start tablet:items-center max-w-[470px]">
            <p className="text-[#2C2738] text-lg tablet:text-center">
              {t("404Text")}
            </p>

            <Link
              href={homeHref}
              className="inline-flex items-center justify-center h-12 px-6 rounded-full bg-[#0A58E4] text-white hover:opacity-90 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A58E4]/40"
            >
              {t("404BackHome")}
            </Link>
          </div>
        </div>

        {/* быстрые ссылки на популярные услуги */}
        <div className="mt-16 grid grid-cols-3 tablet:grid-cols-1 gap-6 tablet:mb-[90px]">
          {quickLinks.map((item) => (
            <NotFoundQuickLink
              key={item.slug}
              locale={locale as "ru" | "ky" | "en"}
              citySlug={citySlug}
              categorySlug={item.slug}
              title={item.title}
              icon={item.icon}
            />
          ))}
        </div>
      </div>
    </div>
  );
}