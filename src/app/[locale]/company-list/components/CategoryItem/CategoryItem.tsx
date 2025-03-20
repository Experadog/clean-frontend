"use client";
import Icon from "@/components/UI/icon/icon";
import React, { useState } from "react";
import { CategoryChildren, CategoryType } from "../../types";
import { useParams } from "next/navigation";

export default function CategoryItem({
  onChangeService,
  onChangeCategory, // Добавляем обработчик для выбора основной категории
  serviceId,
  categoryId, // Передаем текущую выбранную основную категорию
  id, // ID основной категории
  name_ru,
  name_ky,
  name_en,
  children,
  icon,
}: CategoryType & {
  onChangeCategory: (id: number) => void;
  categoryId: number | null;
}) {
  const [categoryChildVisible, setCategoryChildVisible] = useState(false);
  const params = useParams();
  const currentLocale = params.locale || "ru"; // default to 'ru' in case of missing locale

  // Функция для получения имени на основе текущего языка
  const getCategoryName = () => {
    switch (currentLocale) {
      case "ky":
        return name_ky;
      case "en":
        return name_en;
      default:
        return name_ru;
    }
  };

  return (
    <li
      className={`flex flex-col gap-5 leading-[21.99px] text-[18px] text-black-100 ${
        categoryChildVisible ? "font-normal" : "font-medium"
      } hover:cursor-pointer`}
    >
      <span
        className={`flex flex-row justify-between items-center ${
          categoryId === id ? "font-bold text-blue-500" : ""
        }`}
        onClick={() => onChangeCategory(id)} // Фильтрация по основной категории
      >
        <span className="flex items-center gap-1">
          <Icon icon={icon} width={16} height={16} />
          {getCategoryName()}
        </span>
        {children?.length ? (
          <div
            onClick={(e) => {
              e.stopPropagation(); // Чтобы клик не выбирал основную категорию
              setCategoryChildVisible((prev) => !prev);
            }}
          >
            <Icon
              icon="/chevron-right.svg"
              width={16}
              height={16}
              style={`transition-transform ${
                categoryChildVisible ? "rotate-90" : ""
              }`}
            />
          </div>
        ) : null}
      </span>

      {categoryChildVisible && children?.length ? ( // проверка на наличие дочерних элементов
        <ul className="pl-6">
          {children.map((service: CategoryChildren) => (
            <li
              className="flex flex-row items-center font-normal text-lg text-black-100 leading-5 py-1 hover:cursor-pointer"
              key={service.id}
            >
              <label className="flex gap-3">
                <input
                  type="radio"
                  value={service.id}
                  checked={Number(serviceId) === service.id}
                  onChange={(e) => onChangeService(Number(e.target.value))}
                />
                <span>
                  {service[`name_${currentLocale}` as keyof CategoryChildren] ??
                    service.name_ru}
                </span>
              </label>
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}
