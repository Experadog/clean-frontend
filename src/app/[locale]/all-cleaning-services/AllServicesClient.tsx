"use client";

import { api } from "@/app/axios";
import type { AllServiceType } from "@/app/types";
import AllServicesSearch from "@/components/AllServicesSearch/AllServicesSearch";
import Footer from "@/components/Footer/Footer";
import { useReservationContext } from "@/Context/ReservationContext";
import { useRouter } from "@/i18n/routing";
import { useQuery } from "@tanstack/react-query";
import Cookies from "js-cookie";
import { useLocale, useTranslations } from "next-intl";
import { Raleway } from "next/font/google";
import Image from "next/image";
import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

const raleway = Raleway({
  variable: "--font-raleway",
  subsets: ["cyrillic"],
});

type Locale = "ru" | "ky" | "en";

interface Props {
  locale: Locale;
  initialCityId: number | null;
  initialCityName: string | null;
  initialServices: AllServiceType[];
  selectedCityNames?: { ru: string; ky: string; en: string };
  initialCitySlug?: string | null;
}

interface ServicesAllResponse {
  results: AllServiceType[];
}

const normalizeLocale = (l: string): Locale => (l.toLowerCase().split("-")[0] as Locale);

const toSlug = (s: string) =>
  s.toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");

function citySlugFromCookie(fallbackName?: string, fallbackSlug?: string | null): string {
  try {
    const raw = Cookies.get("selected_city");
    if (raw) {
      const parsed = JSON.parse(raw) as { slug?: string; name?: string; name_ru?: string; name_ky?: string; name_en?: string };
      if (parsed.slug) return toSlug(parsed.slug);
      const byName = parsed.name_ru || parsed.name_ky || parsed.name_en || parsed.name;
      if (byName) return toSlug(byName);
    }
  } catch { }
  if (fallbackSlug) return toSlug(fallbackSlug);
  return fallbackName ? toSlug(fallbackName) : "bishkek";
}

export default function AllServicesClient({
  initialCityId,
  initialCityName,
  initialServices,
  selectedCityNames,
  initialCitySlug,
}: Props) {
  const currentLocale = normalizeLocale(useLocale());
  const t = useTranslations();
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();

  const [searchTerm, setSearchTerm] = useState<string>("");
  const [faqOpen, setFaqOpen] = useState(false);

  const { city, setCity } = useReservationContext();

  useEffect(() => {
    // вычисляем slug один раз, без падения в id
    const computedCitySlug =
      (city?.slug && toSlug(String(city.slug))) ||
      (initialCitySlug && toSlug(initialCitySlug)) ||
      toSlug(selectedCityNames?.[currentLocale] ?? initialCityName ?? "Bishkek");

    if (!computedCitySlug) return;

    const params = new URLSearchParams(search?.toString());
    // если уже такой же — ничего не делаем
    if (params.get("city") === computedCitySlug) return;

    params.set("city", computedCitySlug);
    const qs = params.toString();
    const url = qs ? `${pathname}?${qs}` : pathname;

    router.replace(url, { locale: currentLocale, scroll: false });
  }, [
    city?.slug,
    initialCitySlug,
    selectedCityNames,
    initialCityName,
    currentLocale,
    search,
    pathname,
    router,
  ]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!city && initialCityId) {
      const localizedName = selectedCityNames?.[currentLocale] ?? initialCityName ?? t("defaultCity");
      setCity({ id: initialCityId, name: localizedName, slug: initialCitySlug || toSlug(localizedName) });
      Cookies.set("selected_city", JSON.stringify({
        id: initialCityId,
        name_ru: selectedCityNames?.ru,
        name_ky: selectedCityNames?.ky,
        name_en: selectedCityNames?.en,
        name: localizedName,
        slug: initialCitySlug || toSlug(localizedName),
      }), { path: "/", expires: 365 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [city, initialCityId, initialCityName, selectedCityNames, currentLocale, initialCitySlug]);

  useEffect(() => {
    if (!city?.id || !initialCityId) return;
    if (city.id !== initialCityId) return;

    const localizedName =
      selectedCityNames?.[currentLocale] ??
      initialCityName ??
      t("defaultCity");

    if (city.name !== localizedName) {
      setCity({ id: city.id, name: localizedName });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentLocale, selectedCityNames, initialCityName, initialCityId, city?.id]);

  const fetchServices = async (term: string): Promise<ServicesAllResponse> => {
    const res = await api.get<ServicesAllResponse>("/directories/services-all/", {
      params: term ? { search: term } : {},
    });
    return res.data;
  };

  const isInitialState = searchTerm.trim() === "";

  const { data, isFetching } = useQuery<ServicesAllResponse, Error>({
    queryKey: ["services", searchTerm],
    queryFn: () => fetchServices(searchTerm),
    initialData: isInitialState ? { results: initialServices } : undefined,
    placeholderData: (prev) => prev,
    staleTime: 30_000,
  });

  const services = data?.results ?? [];

  const getServiceName = useMemo(() => {
    return (s: AllServiceType): string => {
      switch (currentLocale) {
        case "ru":
          return s.name_ru ?? s.name_ky ?? s.name_en ?? "";
        case "ky":
          return s.name_ky ?? s.name_ru ?? s.name_en ?? "";
        default:
          return s.name_en ?? s.name_ru ?? s.name_ky ?? "";
      }
    };
  }, [currentLocale]);

  const go = useCallback((href: string) => {
    try { router.prefetch(href); } catch { }
    router.replace(href, { locale: currentLocale, scroll: true });
  }, [router, currentLocale]);

  const cityName =
    city?.name ??
    selectedCityNames?.[currentLocale] ??
    initialCityName ??
    t("defaultCity");

  const pageTitle = t("allServicesPageTitle", { city: cityName });
  const pageDescription = t("allServicesPageDescription", { city: cityName });
  const seoBlock = t("allServicesPageSEOTextHtml", { city: cityName });

  const navigateToFiltered = useCallback((serviceId: number, serviceSlugCandidate: string) => {
    Cookies.set("pref_service_id", String(serviceId), { path: "/", expires: 1 / 24 });
    const sSlug = serviceSlugCandidate;
    Cookies.set("pref_service_slug", sSlug, { path: "/", expires: 1 / 24 });

    const citySlug = citySlugFromCookie(cityName, initialCitySlug);
    const seg = `/${sSlug}-v-gorode-${citySlug}`;
    try { router.prefetch(`/all-cleaning-services${seg}`); } catch { }
    try { sessionStorage.setItem("forceScrollTop", "1"); } catch { }
    router.replace(`/all-cleaning-services${seg}`, { locale: currentLocale, scroll: false });
  }, [router, currentLocale, cityName, initialCitySlug]);

  return (
    <>
      <div className="container">
        <nav aria-label="breadcrumb" className="mt-4 mb-2">
          <ol className="flex flex-wrap items-center text-sm text-gray-500 gap-1">
            {/* Главная */}
            <li>
              <a
                href={`/${currentLocale}`}
                onClick={(e) => { e.preventDefault(); go(`/`); }}
                className="hover:text-blue-600 hover:underline"
              >
                {t("breadcrumbHome") ?? "Главная"}
              </a>
            </li>

            <li className="px-1">/</li>

            {/* Страница всех услуг */}
            <li>
              <a>
                {t("breadcrumbAllServices") ?? "Все услуги"}
              </a>
            </li>
          </ol>
        </nav>


        <div className="py-9 tablet:py-5">
          {/* Поиск */}
          <AllServicesSearch onSearch={setSearchTerm} />

          {/* Заголовок */}
          <div className="flex flex-col gap-[15px] justify-center items-center py-9 tablet:py-7">
            <h1 className="text-[40px] text-[#2C2738] tablet:text-[32px] mobile:text-[24px] font-medium leading-[52px] tablet:leading-[41px] mobile:leading-[32px] text-center">
              {pageTitle}
            </h1>
            <p className="text-base text-[#404040] leading-6 text-center">
              {pageDescription}
            </p>
          </div>

          {/* Состояния */}
          {isFetching && <p className="text-center py-4">{t("Loading")}...</p>}
          {!isFetching && services.length === 0 && (
            <p className="text-center py-8 text-lg text-gray-500">
              {t("nothingFoundMatchingYourRequest")}
            </p>
          )}

          {/* Сетка услуг */}
          <ul className="grid grid-cols-6 gap-6 pt-10 tablet:pt-5 tablet:grid-cols-3 mobile:grid-cols-2">
            {services.map((service) => {
              const name = getServiceName(service);
              const sSlug = service.slug || toSlug(name);
              return (
                <li
                  key={service.id}
                  onClick={() => {
                    navigateToFiltered(service.id, sSlug);
                  }}
                  className={`flex flex-col gap-2 py-2 px-3 border border-[#EAEAEA] bg-[#F8FBFE] items-center justify-between rounded-xl transform transition-transform duration-300 hover:scale-105 hover:cursor-pointer ${raleway.variable}`}
                >
                  <Image
                    src={service.icon ? service.icon : "/defaultServiceIcon.svg"}
                    alt="icon"
                    width={56}
                    height={56}
                    className="p-1 h-[56px] w-[56px]"
                    unoptimized
                    loading="lazy"
                  />
                  <h4 className="text-base text-center text-[#404040] font-semibold">
                    {name}
                  </h4>
                  <span className="flex justify-between text-[#7B7B7B]">
                    <p>{t("from")}</p>
                    <p className="px-1">{service.min_price}</p>
                    <p>{t("to")}</p>
                    <p className="px-1 text-[#7B7B7B]">{service.max_price}</p>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* SEO-текстовый блок */}
        <div className="flex flex-col items-center pt-9 tablet:pt-7">
          <button
            type="button"
            onClick={() => setFaqOpen((prev) => !prev)}
            className="text-lg font-medium text-blue-600 hover:underline focus:outline-none"
          >
            {t("frequentlyAskedQuestions")}
          </button>

          {faqOpen && (
            <div className="mt-4 max-w-4xl w-full text-center">
              {seoBlock}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
}