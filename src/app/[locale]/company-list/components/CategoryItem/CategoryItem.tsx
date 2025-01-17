import Icon from "@/components/UI/icon/icon";
import React, { useState } from "react";
import { CategoryChildren } from "../../types";
type CategoryItemType = {
  onChangeService: (val: string) => void;
  name: string;
  children: CategoryChildren[];
  serviceId: number | null | undefined;
  currentLocale: string;
};
export default function CategoryItem({
  onChangeService,
  name,
  children,
  serviceId,
  currentLocale,
}: CategoryItemType) {
  const [categoryChildVisible, setCategoryChildVisible] = useState(false);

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
        <span>{name}</span>
        <Icon icon={"/chevron-right.svg"} width={16} height={16} />
      </span>
      {categoryChildVisible ? (
        <ul className="pl-6">
          {children?.map((service) => {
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
                  <span> {service[`name_${currentLocale}`] !== null
                    ? service[`name_${currentLocale}`]
                    : service.name_ru
                  }</span>
                </label>
              </li>
            );
          })}
        </ul>
      ) : null}
    </li>
  );
}
