"use client";

import { usePathname } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import Link from "next/link";
import Icon from "../UI/icon/icon";

export default function Footer() {
  const locale = useLocale();
  const pathName = usePathname();
  const t = useTranslations();

  const SITE_URL = "https://clean.kg";

  if (pathName.includes("reservation")) return null;

  const onNavigateMain = () => {
    const isLocalhost = window.location.hostname.includes("localhost");
    const protocol = window.location.protocol;
    const port = window.location.port ? `:${window.location.port}` : "";

    const hostParts = window.location.hostname.split(".");
    const hasSubdomain = isLocalhost
      ? hostParts.length > 1
      : hostParts.length > 2;

    const baseDomain = isLocalhost ? `localhost${port}` : "clean.kg";

    const currentLocale = window.location.pathname.split("/")[1] || "ky";

    if (hasSubdomain) {
      window.location.href = `${protocol}//${baseDomain}/${currentLocale}`;
    } else {
      window.location.href = `/${currentLocale}`;
    }
  };

  return (
    <footer className="flex flex-col mt-10 bg-footer">
      <div className="container">
        <div className="flex items-center justify-between gap-4 flex-wrap py-6">
          <button onClick={onNavigateMain}>
            <Image height={40} width={90} src="/logo_main.svg" alt="logo" className="w-[90px] h-[40px]" />
          </button>
          <ul className="flex flex-wrap gap-4 items-start text-sm text-gray-700 tablet:flex-col [&>li]:flex [&>li]:items-center [&>li]:gap-4">
            <li className="before:content-['•'] before:mx-2 first:before:content-none tablet:before:content-none hover:text-[#1A78F2]">
              <Link
                href={`${SITE_URL}/${locale}/`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("breadcrumbHome")}
              </Link>
            </li>

            <li className="before:content-['•'] before:mx-2 first:before:content-none tablet:before:content-none hover:text-[#1A78F2]">
              <Link
                href={`${SITE_URL}/${locale}/blog/`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("blogTitle")}
              </Link>
            </li>

            <li className="before:content-['•'] before:mx-2 first:before:content-none tablet:before:content-none hover:text-[#1A78F2]">
              <Link
                href={`${SITE_URL}/${locale}/all-cleaning-services/`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("servicesCatalog")}
              </Link>
            </li>

          </ul>
        </div>
        <div className="flex flex-row border-t pt-10 pb-10 justify-between tablet:gap-4 tablet:flex-col">
          <ul className="flex flex-wrap gap-4 items-start text-sm text-gray-700 tablet:flex-col [&>li]:flex [&>li]:items-center [&>li]:gap-4">
            <li className="before:content-['•'] before:mx-2 first:before:content-none tablet:before:content-none hover:text-[#1A78F2]">
              <Link
                href={`${SITE_URL}/${locale}/privacy-policy`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("privacyPolicy")}
              </Link>
            </li>
            <li className="before:content-['•'] before:mx-2 first:before:content-none tablet:before:content-none hover:text-[#1A78F2]">
              <Link
                href={`${SITE_URL}/${locale}/personal-data-consent`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("personalDataConsent")}
              </Link>
            </li>
            {/* <li className="before:content-['•'] before:mx-2 first:before:content-none tablet:before:content-none hover:text-[#1A78F2]">
              <Link
                href={`${SITE_URL}/${locale}/customer-offer`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("customerOffer")}
              </Link>
            </li>
            <li className="before:content-['•'] before:mx-2 first:before:content-none tablet:before:content-none hover:text-[#1A78F2]">
              <Link
                href={`${SITE_URL}/${locale}/contractor-offer`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("contractorOffer")}
              </Link>
            </li> */}
          </ul>

          <ul className="flex flex-row gap-3 items-center">
            <li>
              <Link href="https://www.facebook.com/cleancrm/" target="_blank">
                <Icon icon={"/facebook_icon.svg"} width={30} height={30} />
              </Link>
            </li>
            <li>
              <Link href="https://wa.me/996702608090/" target="_blank">
                <Icon icon={"/whatsapp_icon.svg"} width={30} height={30} />
              </Link>
            </li>
            <li>
              <Link href="https://www.instagram.com/clean_crm/" target="_blank">
                <Icon icon={"/instagram_icon.svg"} width={30} height={30} />
              </Link>
            </li>
          </ul>
        </div>
        <div className="flex items-center justify-center pb-10">
          <p className="text-sm text-gray-700">
            © 2024 Clean тейлоо кызматы, Inc.
          </p>
        </div>
      </div>
    </footer>
  );
}