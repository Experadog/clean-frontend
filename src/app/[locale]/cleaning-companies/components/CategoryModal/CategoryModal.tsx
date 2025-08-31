"use client";
import Icon from "@/components/UI/icon/icon";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { CategoryChildren, CategoryType } from "../../types";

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
  const currentLocale = (locale || "ky") as "ky" | "ru" | "en";

  const [openedCategoryId, setOpenedCategoryId] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(categoryId);
  const [selectedService, setSelectedService] = useState<number | null>(serviceId);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    setSelectedCategory(categoryId);
    setSelectedService(serviceId);
  }, [categoryId, serviceId]);

  const onCategoryItemSubmit = () => {
    if (selectedService != null) {
      onChangeService(selectedService);
    } else if (selectedCategory != null) {
      onChangeCategory(selectedCategory);
    }
    setCategoryVisible(false);
  };

  const filteredCategories = useMemo(() => {
    const lowerSearch = searchTerm.trim().toLowerCase();

    if (!lowerSearch) return categories;

    return categories
      .map((category) => {
        const categoryName =
          String(category[`name_${currentLocale}` as keyof CategoryType]) ?? category.name_ky;

        const matchedCategory =
          categoryName.toLowerCase().includes(lowerSearch);

        const filteredChildren = category.children?.filter((child) => {
          const childName =
            String(child[`name_${currentLocale}` as keyof CategoryChildren]) ?? child.name_ky;
          return childName.toLowerCase().includes(lowerSearch);
        });

        if (matchedCategory || filteredChildren?.length) {
          return {
            ...category,
            children: matchedCategory ? category.children : filteredChildren,
          };
        }

        return null;
      })
      .filter(Boolean) as CategoryType[];
  }, [categories, searchTerm, currentLocale]);

  if (!categoryVisible) return null;

  return (
    <div className="w-full h-full z-40 fixed top-0 bg-white">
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
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Icon icon="/search_2_icon.svg" width={24} height={24} />
          </div>
        </div>

        {/* Category list */}
        <ul className="flex-1 overflow-y-auto">
          {filteredCategories.map((category) => {
            const name = category[`name_${currentLocale}` as keyof CategoryType] ?? category.name_ky;
            const isActive = selectedCategory === category.id && !selectedService;
            const isOpen = openedCategoryId === category.id;

            return (
              <li key={category.id} className="mb-2">
                <div
                  onClick={() => {
                    setSelectedCategory(category.id);
                    setSelectedService(null);
                    setOpenedCategoryId(isOpen ? null : category.id);
                  }}
                  className={`flex justify-between items-center py-2 cursor-pointer px-2 rounded ${isActive ? "text-blue-500 font-bold" : "text-black-100 font-medium"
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
                      className={`transition-transform ${isOpen ? "rotate-90" : ""}`}
                    />
                  ) : null}
                </div>

                {isOpen && category.children?.length ? (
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
                              service.name_ky}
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
        <div className="mt-4 mb-20 flex gap-4">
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
