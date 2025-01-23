import Icon from "@/components/UI/icon/icon";
import React, { useState } from "react";
import { CategoryChildren, CategoryType } from "../../types";
import { useParams } from "next/navigation";

export default function CategoryItem({
  onChangeService,
  serviceId,
  name_ru,
  name_ky,
  name_en,
  children
  }: CategoryType ) {
  const [categoryChildVisible, setCategoryChildVisible] = useState(false);
  const params = useParams();
  const currentLocale = params.locale
  
  return (
    <li
      className={`flex flex-col gap-5 leading-[21.99px] text-[18px] text-black-100 ${
        categoryChildVisible ? "font-normal" : "font-medium"
      }  hover:cursor-pointer`}
    >
      <span
        onClick={() => setCategoryChildVisible(!categoryChildVisible)}
        className="flex flex-row justify-between items-center"
      >
        <span>
          {
            (currentLocale === "ky" && name_ky) ||
            (currentLocale === "en" && name_en) ||
            name_ru
          }
        </span>
        <Icon icon={"/chevron-right.svg"} width={16} height={16} />
      </span>
      {categoryChildVisible ? (
        <ul className="pl-6">
          {children?.map((service: CategoryChildren) => {
            return (
              <li
                className="flex flex-row items-center font-normal text-lg text-black-100 leading-5 py-1 hover:cursor-pointer"
                key={service.id}
              >
                <label className="flex gap-3">
                  <input
                    type="radio"
                    value={service.id}
                    checked={serviceId === service.id}
                    onChange={(e) => onChangeService(e.target.value)}
                  />
                  <span> {service[`name_${currentLocale}` as keyof CategoryChildren] ?? service.name_ru}</span>
                </label>
              </li>
            );
          })}
        </ul>
      ) : null}
    </li>
  );
}
