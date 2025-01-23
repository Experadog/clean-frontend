import { Locale } from "@/i18n/routing";
import React from "react";
import { useParams } from "next/navigation";

type RouteItemType = {
  status: boolean;
  state: string;
link: {
    name_ru: string;
    name_ky: string;
    name_en: string;
  }};

type RouteListProps = {
  routes: RouteItemType[];
  pathname: string;
  isCompact?: boolean; // Если true, стили подходят для мобилки/планшета
};

export default function RouteList({ routes, pathname, isCompact = false }: RouteListProps) {
  const params = useParams();
  const currentLocale = params.locele as Locale
  console.log("routes:", routes);
  return (
    <nav
      style={isCompact ? { overflow: "auto", width: "100%", scrollbarWidth: "none", msOverflowStyle: "none" } : {}}
      className={`flex flex-row ${isCompact ? "snap-x w-full py-6" : "gap-7"}`}
    >
      <ul className={`flex flex-row ${isCompact ? "gap-7" : ""}`}>
        {routes.map((nav, key) => (
          <li
            className={`flex ${isCompact ? "w-[20%]" : ""} flex-row items-center gap-2`}
            key={key}
          >
            <div
              className={`rounded-md border ${
                nav.status
                  ? "bg-[#0162DD]"
                  : pathname === `/reservation/${nav.state}`
                  ? "bg-[#0162DD]"
                  : "bg-[#ABABAB]"
              } py-[3px] px-2 text-white`}
            >
              {nav.status ? "\u2713" : key + 1}
            </div>
            <p className="text-sm font-semibold text-[#ABABAB]">{nav.link[`name_${currentLocale}`] ?? nav.link.name_ru}</p>
          </li>
        ))}
      </ul>
    </nav>
  );
}
