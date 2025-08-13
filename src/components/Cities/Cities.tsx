"use client";
import { getCityes } from "@/app/[locale]/account/api/api";
import { useReservationContext } from "@/Context/ReservationContext";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { RefObject } from "react";
import Icon from "../UI/icon/icon";

interface IProps {
  cityIsOpen: boolean;
  setCityIsOpen: (value: boolean) => void;
  cityRef: RefObject<HTMLLIElement>;
}

export interface CityProps {
  id: number;
  name: string;
}

export const Cities = ({ cityIsOpen, setCityIsOpen, cityRef }: IProps) => {
  const t = useTranslations();
  const cities = useQuery({
    queryKey: ["cities"],
    queryFn: () => getCityes(),
    select: (data) => data.data,
  });

  const { city, setCity } = useReservationContext();

  return (
    <li ref={cityRef} className="relative px-2 flex-1 basis-6">
      <div
        onClick={() => setCityIsOpen(!cityIsOpen)}
        className="w-[120px] px-2 py-1 text-sm text-[#000] bg-white cursor-pointer flex gap-2 items-center"
      >
        <span className="text-base whitespace-nowrap">{city?.name || `${t("selectCity")}`}</span>
        <Icon icon="/bottom_icon.svg" width={10} height={6} />
      </div>

      {cityIsOpen && (
        <ul className="absolute z-50 mt-1 w-[150px] overflow-y-auto border rounded-[10px] bg-white shadow-md">
          {cities?.data?.results?.map((item: CityProps) => (
            <li
              key={item.id}
              onClick={() => {
                setCity({ id: item.id, name: item.name });
                setCityIsOpen(false);
              }}
              className={`px-[11px] py-3 hover:bg-[#F3F3F3] text-[#6B6B6B] cursor-pointer text-sm rounded-[10px] whitespace-nowrap ${city?.name === item.name ? "bg-[#F3F3F3]" : ""
                }`}
            >
              {item.name}
            </li>
          ))}
        </ul>
      )}
    </li>
  );
};
