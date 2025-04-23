"use client";
import Icon from "@/components/UI/icon/icon";
import { CompanyNumbersType, DetailCompany } from "../types";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { formatPhoneNumber } from "@/utls";

export const PhoneNumbersMobile = ({
  companyData,
}: {
  companyData: DetailCompany;
}) => {
  const t = useTranslations();
  const [selected, setSelected] = useState<CompanyNumbersType | null>(null);
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (companyData?.company_numbers?.length > 0) {
      setSelected(companyData.company_numbers[0]);
    } else if (companyData?.phone) {
      setSelected({ id: 999, phone_number: companyData.phone });
    }
  }, [companyData]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);
  return (
    <div
      ref={dropdownRef}
      className="relative text-base border border-gray-900 rounded-[188px] bg-white text-gray-800 hover:bg-gray-75 transition duration-300 w-full hidden mobile:flex justify-center"
    >
      {companyData?.certified_company ? (
        <div className="flex items-center justify-center gap-2 px-5 py-3 tablet:py-[18px] mobile:py-[18px] cursor-pointer w-full">
        <div
          onClick={() => setOpen(!open)}
          className="flex items-center gap-2"
        >
          <Icon icon="/phone_down.svg" width={24} height={24} />
          <span className="text-base font-medium">
            {selected ? formatPhoneNumber(selected.phone_number) : ""}
          </span>
        </div>

        <a href={`tel:${selected?.phone_number}`} className="bg-gray-200 rounded-full p-1">
          <Icon icon="/phoneCompanyIcon.svg" width={24} height={24} style="text-white" />
        </a>
      </div>
      ) : (
        <span className="px-5 py-4 block">{t("showNumber")}</span>
      )}

      {open && companyData?.company_numbers?.length > 1 && (
        <ul className="absolute z-50 left-0 top-[75px] w-full bg-white border border-gray-200 rounded-[10px] shadow-md overflow-y-auto">
          {companyData.company_numbers.map((item) => (
            <li
              key={item.id}
              onClick={() => {
                setSelected(item);
                setOpen(false);
              }}
              className={`px-[11px] py-3 hover:bg-[#F3F3F3] cursor-pointer text-[#6B6B6B] rounded-[10px] ${
                selected?.phone_number === item?.phone_number
                  ? "bg-[#F3F3F3]"
                  : ""
              }`}
            >
              <span>{formatPhoneNumber(item.phone_number)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
