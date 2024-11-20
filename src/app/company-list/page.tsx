"use client";
import React, { useEffect, useState } from "react";
import { api } from "../axios";
import CompanyCard from "./components/company-card/company-card";
import { CategoryType, CompanyItemType } from "./types";
import { useSearchParams } from "next/navigation";
import Icon from "@/components/UI/icon/icon";

export default function CompanyList() {
  const searchParams = useSearchParams();

  const category = searchParams.get("category");
  const [companies, setCompanies] = useState([]);
  const [categories, setCategories] = useState([]);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [categoryId, setCategory] = useState<number>();
  const [serviceId, setService] = useState<number | null>();

  useEffect(() => {
    setCategory(Number(category));
  }, []);

  useEffect(() => {
    api
      .get("/companies/", {
        params: { services__service_id: serviceId, category_id: null },
      })
      .then((res) => {
        setCompanies(res.data.results);
      });
  }, [serviceId]);

  const onChangeService = (value: string) => {
    setService(Number(value));
  };

  useEffect(() => {
    api
      .get("/directories/categories/")
      .then((res) => {
        setCategories(res.data.results);
      })
      .catch((e) => {
        console.log(e);
      });
  }, []);

  return (
    <div className="container mx-auto">
      <div className="flex flex-col gap-4">
        <h3 className="text-base text-black-300 py-5 font-normal">
          Результпты поиска по вашим запросам {companies.length}+ Компаний
        </h3>
        <div className="flex flex-row tablet:flex-col justify-between">
          <div className="w-[33%] border rounded-2xl p-6 tablet:hidden">
            <input
              placeholder="Поиск"
              type="text"
              className="border rounded-[10px] px-5 py-2 w-full"
            />
            <span className="flex flex-row justify-between py-5">
              <h3 className="text-black-100 text-xl font-normal text-[20px]">
                Категории
              </h3>
              <Icon icon={"/setting_icon.svg"} width={20} height={20} />
            </span>
            <ul className="border-t border-b py-5">
              {categories?.map((category: CategoryType, key) => {
                return (
                  <li
                    className="text-[18px] text-black-100 font-medium py-2"
                    key={key}
                  >
                    <span className="flex flex-row justify-between items-center">
                      <span>{category?.name_ru}</span>
                      <Icon
                        icon={"/chevron-right.svg"}
                        width={16}
                        height={16}
                      />
                    </span>

                    <ul className="px-3">
                      {category?.children?.map((service) => {
                        return (
                          <li
                            className=" flex flex-row items-center text-lg text-black-100 font-medium py-1"
                            key={service.id}
                          >
                            <label className="flex">
                              <input
                                type="radio"
                                value={service.id}
                                checked={serviceId === service.id}
                                onChange={(e) =>
                                  onChangeService(e.target.value)
                                }
                              />
                              <span className="px-1"> {service.name_ru}</span>
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="hidden flex-row justify-between tablet:flex gap-3">
            <button className=" flex flex-row  items-center justify-between border px-4 py-2 w-6/12 rounded-[20px]">
              <p className="text-[20px] mobile:text-base">Категории</p>
              <button className="border rounded-full p-2 bg-white items-center">
                <Icon icon={"/setting_icon.svg"} width={20} height={20} />
              </button>
            </button>
            <button className="border px-2 py-4 w-6/12 rounded-[20px]">
              <p className="text-[20px] mobile:text-base">Сортировка</p>
            </button>
          </div>
          <div className="flex flex-row justify-between ml-6 w-[75%] flex-wrap tablet:w-full tablet:ml-0  h-auto tablet:pt-5  tablet:flex-wrap">
            {companies.map((company: CompanyItemType) => {
              return (
                <CompanyCard
                  key={company.id}
                  name={company.name}
                  id={company.id}
                  logo={company.logo}
                  services={company.services}
                  background_photo={company.background_photo}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
