"use client";
import React, { useState, useEffect } from "react";
import { CategoryType, CategoryChildren } from "../../types";
import Icon from "@/components/UI/icon/icon";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";

type OpenItems = { [key: number]: boolean };

export default function CategoryModal({
  categories,
  categoryVisible,
  setCategoryVisible,
  categoryId,
  serviceId,
  onChangeCategory,
  onChangeService,
}: {
  categories: CategoryType[];
  categoryVisible: boolean;
  setCategoryVisible: (val: boolean) => void;
  categoryId: number | null;
  serviceId: number | null;
  onChangeCategory: (id: number) => void;
  onChangeService: (id: number) => void;
}) {
  const { locale } = useParams();
  const t = useTranslations();
  const currentLocale = (locale || "ru") as "ru" | "ky" | "en";

  const [openItems, setOpenItems] = useState<OpenItems>({});
  const [selectedCategory, setSelectedCategory] = useState<number | null>(categoryId);
  const [selectedService, setSelectedService] = useState<number | null>(serviceId);

  useEffect(() => {
    setSelectedCategory(categoryId);
    setSelectedService(serviceId);
  }, [categoryId, serviceId]);

  const toggleItem = (index: number) => {
    setOpenItems((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const onCategoryItemSubmit = () => {
    if (selectedService != null) {
      onChangeService(selectedService);
    } else if (selectedCategory != null) {
      onChangeCategory(selectedCategory);
    }
    setCategoryVisible(false);
  };

  if (!categoryVisible) return null;

  return (
    <div className="w-full h-full z-10 fixed top-0 bg-white">
      <div className="flex flex-col h-screen px-6 pb-6 border-2">
        {/* Header */}
        <div className="border-b flex items-center py-5">
          <button onClick={() => setCategoryVisible(false)}>
            <Icon icon={"/clear_icon.svg"} width={32} height={32} />
          </button>
          <h2 className="text-xl font-normal leading-5 px-2">{t("categories")}</h2>
        </div>

        {/* Search */}
        <div className="my-4">
          <div className="border flex items-center px-3 py-3 bg-[#FAFAFA] rounded-[10px]">
            <input
              className="w-full px-0 focus:outline-none bg-[#FAFAFA]"
              placeholder={t("search")}
            />
            <Icon icon="/search_2_icon.svg" width={24} height={24} />
          </div>
        </div>

        {/* Category list */}
        <ul className="flex-1 overflow-y-auto">
          {categories.map((category, index) => {
            const name = category[`name_${currentLocale}` as keyof CategoryType] ?? category.name_ru;
            const isActive = selectedCategory === category.id && !selectedService;

            return (
              <li key={category.id} className="mb-2">
                <div
                  onClick={() => {
                    setSelectedCategory(category.id);
                    setSelectedService(null);
                    toggleItem(index);
                  }}
                  className={`flex justify-between items-center py-2 cursor-pointer px-2 rounded ${
                    isActive ? "text-blue-500 font-bold" : "text-black-100 font-medium"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Icon icon={category.icon} width={18} height={18} />
                    {String(name)}
                  </span>
                  {category.children?.length ? (
                    <Icon
                      icon="/chevron-right.svg"
                      width={16}
                      height={16}
                      style={`transition-transform ${openItems[index] ? "rotate-90" : ""}`}
                    />
                  ) : null}
                </div>

                {openItems[index] && category.children?.length ? (
                  <ul className="pl-6 mt-1">
                    {category.children.map((service) => (
                      <li key={service.id} className="py-1">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            checked={selectedService === service.id}
                            onChange={() => {
                              setSelectedCategory(category.id);
                              setSelectedService(service.id);
                            }}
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
          })}
        </ul>

        {/* Action buttons */}
        <div className="mt-4 flex gap-4">
          <button
            onClick={() => {
              setSelectedCategory(null);
              setSelectedService(null);
              setCategoryVisible(false);
            }}
            className="w-full text-gray-400 px-4 py-3 rounded-[40px] border hover:bg-gray-75 transition"
          >
            {t("cancel")}
          </button>
          <button
            onClick={onCategoryItemSubmit}
            className="w-full bg-blue-100 text-white px-4 py-3 rounded-[40px] hover:bg-blue-300 transition"
          >
            {t("apply")}
          </button>
        </div>
      </div>
    </div>
  );
}
