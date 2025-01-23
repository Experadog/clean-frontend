import React, { useState } from "react";
import { CategoryType, CategoryChildren } from "../../types";
import Icon from "@/components/UI/icon/icon";
import { api } from "@/app/axios";
import {useTranslations} from 'next-intl';
import { useParams } from "next/navigation";


type OpenItems = { [key: number]: boolean };
export default function CategoryModal({
  categories,
  categoryVisible,
  setCategoryVisible,
  setCompanies,
}: {
  categories: CategoryType[];
  categoryVisible: boolean;
  setCompanies: (val: []) => void;
  setCategoryVisible: (val: boolean) => void;
}) {
  const params = useParams();
  const currentLocale = params.locale
  const t = useTranslations();
  const [openItems, setOpenItems] = useState<OpenItems>({});
  const [serviceId, setService] = useState<number | null>(null);

  const toggleItem = (index: number) => {
    setOpenItems((prev) => ({
      prev,
      [index]: !prev[index],
    }));
  };

  const onCategoryItemSubmit = () => {
    api
      .get("/companies/", {
        params: { category_id: serviceId },
      })
      .then((res) => {
        setService(null);
        setCompanies(res.data.results);
        setCategoryVisible(false);
      });
  };

  if (!categoryVisible) return null;
  return (
    <div className="w-full h-full z-10 fixed top-0 border bg-white">
      <div className="flex  flex-col justify-start gap-5 tablet:max-w-full bg-white h-screen px-10 pb-10 border-2">
        <div className="border-b flex justify-start items-center py-5">
          <button onClick={() => setCategoryVisible(false)}>
            <Icon icon={"/clear_icon.svg"} width={32} height={32} />
          </button>
          <h2 className="text-xl fonr-normal leading-5 px-2">{t('categories')}</h2>
        </div>
        <div className="gap-4 flex flex-col">
          <div className="border flex justify-between px-3 py-3 bg-[#FAFAFA] rounded-[10px]">
            <input
              className="w-full h-full px-0 m-0 focus:outline-none bg-[#FAFAFA]"
              placeholder={t('search')}
            />
            <Icon icon="/search_2_icon.svg" width={24} height={24} />
          </div>
          <ul>
            {categories?.map((category: CategoryType, key: number) => {
              return (
                <li
                  className="text-[18px] text-black-100 font-medium py-2 leading-[21px]"
                  key={key}
                >
                  <span
                    onClick={() => toggleItem(key)}
                    className="flex hover:cursor-pointer flex-row justify-between items-center"
                  >
                    <span>
                      {String(category[`name_${currentLocale}` as keyof CategoryType] ?? category.name_ru)}
                    </span>
                    {openItems[key] ? (
                      <Icon
                        icon={"/chevron_right_icon.svg"}
                        width={16}
                        height={16}
                      />
                    ) : (
                      <Icon
                        icon={"/chevron_bottom_icon.svg"}
                        width={16}
                        height={16}
                      />
                    )}
                  </span>
                  {openItems[key] && category.children && category.children?.length > 0 && (
                    <ul className="px-3">
                      {category?.children?.map((service: CategoryChildren) => {
                        return (
                          <li
                            onClick={() => setService(service.id)}
                            className="flex flex-row items-center my-2 leading-[20.88px] text-lg text-black-100 font-normal py-1 hover:cursor-pointer"
                            key={service.id}
                          >
                            <label className="flex">
                              <input
                                checked={serviceId === service.id}
                                type="radio"
                                value={service.id}
                              />
                              <span className="px-1">
                                {service[`name_${currentLocale}` as keyof CategoryChildren] ?? service.name_ru}
                              </span>
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
        <div className="flex flex-col justify-end flex-1">
          <div className="flex flex-row justify-between font-medium bg-white gap-[5px]">
            <button
              onClick={() => setService(null)}
              className="text-gray-400 w-full px-4 py-3 rounded-[40px] border hover:bg-gray-75 transition duration-300"
            >
              {t('cancel')}
            </button>
            <button
              onClick={() => onCategoryItemSubmit()}
              className="bg-blue-100 w-full text-white rounded-[40px] px-4 py-3 hover:bg-blue-300 transition duration-300"
            >
              {t('apply')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
