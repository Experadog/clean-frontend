import Icon from "@/components/UI/icon/icon";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import React from "react";
import { CategoryChildren, ServiceType } from "../../types";
import AreaSelector from "./AreaSelector";

interface ServiceSelectorProps {
    services: ServiceType[];
    selectedServiceId: number | null;
    onSelectService: (id: number) => void;
    categoryId: number | null;
    area: number | null;
    setArea: (val: number | null) => void;
    disabledServices: number[]; // ⬅️ Добавляем список заблокированных услуг
}

const ServiceSelector: React.FC<ServiceSelectorProps> = ({
    services,
    selectedServiceId,
    onSelectService,
    categoryId,
    area,
    setArea,
    disabledServices, // ⬅️ Получаем список заблокированных услуг
}) => {
    const params = useParams();
    const currentLocale = params.locale as string;
    const t = useTranslations();

    const renderUnit = (unit: string) => {
        switch (unit) {
            case "m2":
                return t("m2");
            case "landing_place":
                return t("landing_place");
            case "piece":
                return t("piece");
            case "kit":
                return t("kit");
            case "place":
                return t("place");
            case "unit":
                return t("unit");
            default:
                return unit ?? "";
        }
    };

    return (
        <div className="flex flex-col w-full">
            <h4 className="text-[#1B1C1F] text-sm font-normal">
                {t("whatKindOfCleaningDoYouWant")}
            </h4>
            <div
                // style={{
                //     overflow: "auto",
                //     width: "100%",
                //     scrollbarWidth: "none",
                //     msOverflowStyle: "none",
                // }}
                className="
      flex flex-row mt-4 gap-2
      overflow-x-auto overflow-y-hidden
      snap-x snap-mandatory
      w-full
      scroll-smooth
    "
                style={{
                    scrollbarWidth: "thin", // Firefox — тонкий скролл
                    scrollbarColor: "#C9CED6 transparent", // Цвет ползунка и трека
                }}
            >
                {services.map((service: ServiceType) => {
                    const isDisabled = disabledServices.includes(service.id);
                    return (
                        <div
                            key={service.id}
                            onClick={() => {
                                if (!isDisabled) {
                                    onSelectService(service.id);
                                }
                            }}
                            className={`flex-shrink-0 snap-start cursor-pointer w-1/5 tablet:w-[20%] mobile:w-[121px] rounded-[7px] flex flex-col justify-center items-center px-8 py-3
                                ${
                                    selectedServiceId === service.id
                                        ? "border border-[#0162DD]"
                                        : "bg-[#FFFFFF] border border-white"
                                }
                                ${
                                    isDisabled
                                        ? "opacity-50 cursor-not-allowed"
                                        : ""
                                } // ⬅️ Делаем неактивным
                            `}
                        >
                            <Icon icon={service.icon} width={44} height={44} />
                            <h4 className="text-[#000000] font-medium text-center py-3">
                                {service.service[
                                    `name_${currentLocale}` as keyof CategoryChildren
                                ] ?? service.service.name_ky}
                            </h4>
                            <p className="text-xs font-semibold text-[#000000] border-t border-[#ABABAB] py-3">
                                {service.price}/{renderUnit(service.unit)}
                            </p>
                            {categoryId !== 1 &&
                                selectedServiceId === service.id && (
                                    <AreaSelector
                                        area={area}
                                        setArea={setArea}
                                        isFirstCategory={categoryId === 1}
                                    />
                                )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default ServiceSelector;
