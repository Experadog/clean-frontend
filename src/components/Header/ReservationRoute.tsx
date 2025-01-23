import { Locale, usePathname } from "@/i18n/routing";
import React from "react";
import { useParams } from "next/navigation";

type RoutesType = {
  routes: RouteItemType[];
};

export type RouteItemType = {
  status: boolean;
  state: string;
  link: {
    name_ru: string;
    name_ky: string;
    name_en: string;
  }
};

export default function ReservationRoute({ routes }: RoutesType) {
  const pathName = usePathname();
  const params = useParams();
  const currentLocale = params.locele as Locale

  return (
    <nav
      style={{
        overflow: "auto",
        width: "100%",
        scrollbarWidth: "none",
        msOverflowStyle: "none",
      }}
      className="flex flex-row snap-x w-full py-6"
    >
      <ul className="flex flex-row gap-7">
        {routes.map((nav, key) => {
          return (
            <li className="flex w-[20%] flex-row items-center gap-2" key={key}>
              <div
                className={`rounded-md border border-[#ABABAB] py-[3px] px-2  ${
                  nav.status
                    ? "bg-[#0162DD]"
                    : `${
                        `${pathName}` === `/reservation/` + nav.state
                          ? "bg-[#0162DD]"
                          : "bg-[#ABABAB]"
                      }`
                } text-white`}
              >
                {nav.status ? "\u2713" : key + 1}
              </div>
              <p className="text-sm font-semibold text-[#ABABAB]">{nav.link[`name_${currentLocale}`] ?? nav.link.name_ru}</p>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
