import Icon from "@/components/UI/icon/icon";
import React, { useState } from "react";
import Image from "next/image";
import { PaymentEnum } from "@/app/types";
import { formatPeriod, formatToCustomString, PeriodKey } from "@/utls";
import Som from "../../../../../../public/som_sign_icon.svg.svg";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import { Locale } from "@/i18n/routing";
import { useReservationContext } from "@/Context/ReservationContext";

type ServiceNameType = {
    name_en: string;
    name_ky: string;
    name_ru: string;
};

type ServicesType = {
    cleaning_area: number;
    service: ServiceNameType;
    id: number;
    price: number;
    unit: string;
};

type ReservationType = {
    reservation: {
        company: {
            id: number;
            logo: string;
            name: string;
            unit: string;
            slug: string;
        };
        reservation_services: ServicesType[];
        date_time_of_cleaning: string;
        regularity: PeriodKey;
        payment_method: PaymentEnum;
        address: {
            address: string;
            house_number: number;
            number_of_apartments: string;
            city: {
                name: string;
            };
        };
        contact_person: {
            contact_person: string;
            middle_name: string;
            phone: string;
        };
    };
};

const onNavigate = (slug: string, id: number) => {
    const isLocalhost = window.location.hostname === "localhost";
    const protocol = window.location.protocol;
    const subdomain = isLocalhost
      ? `${slug}.localhost:3000`
      : `${slug}.front.clean.kg`;

    localStorage.setItem("companyId", JSON.stringify(id));
    window.location.href = `${protocol}//${subdomain}`;
  };

export default function DetailReservation({ reservation }: ReservationType) {
    const [stars] = useState([1, 2, 3, 4, 5]);
    const t = useTranslations();
    const params = useParams();
    const currentLocale = params.locale as Locale;
    const { totalCleaningAreaPrice } = useReservationContext();

    return (
        <div className="flex flex-col justify-between bg-[#F3F6FB] tablet:w-full mobile:w-full rounded-[16px] tablet:rounded-t-none mobile:h-[84vh] tablet:h-[84vh] mobile:rounded-t-none p-6 overflow-y-auto">
            <div>
                <h2 className="text-xl text-[#000000] font-medium">
                    {t("reservationDetails")}
                </h2>
                <div className="py-[27px]">
                    <div className="flex flex-row gap-2">
                        <div onClick={() => onNavigate(reservation?.company.slug, reservation?.company.id)} className="flex items-center justify-center border-2 border-[#C9C9C9] h-16 w-16 rounded-full overflow-hidden cursor-pointer">
                            <Image
                                src={reservation?.company.logo}
                                width={64}
                                height={64}
                                alt="logo"
                                className="rounded-full w-full h-full object-cover"
                            />
                        </div>
                        <div className="flex flex-col">
                            <h4 className="text-lg text-[#1C1C1C] font-medium">
                                {reservation?.company?.name}
                            </h4>
                            <span className="flex flex-row  items-center">
                                {stars.map((star) => {
                                    return (
                                        <Icon
                                            key={star}
                                            icon={"/star_feedback_in.svg"}
                                            width={24}
                                            height={24}
                                        />
                                    );
                                })}
                                <p className="px-2 text-base font-normal text-gray-500">
                                    0 {t("reviews")}
                                </p>
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="border-y py-6">
                <p className="text-[#767E8C] text-sm font-medium">
                    {t("service")}:
                </p>
                <div className="flex flex-col gap-5 mt-[18px]">
                    {reservation?.reservation_services.map((item) => {
                        return (
                            <div className="flex flex-col gap-1" key={item.id}>
                                <span className="flex flex-row justify-between">
                                    <p
                                        key={item.id}
                                        className="text-base font-normal text-[#1B1C1F]"
                                    >
                                        {item.service[
                                            `name_${currentLocale}`
                                        ] || item.service.name_ru}
                                    </p>
                                    {/* <p
                    key={item.id}
                    className="text-sm font-normal text-[#767E8C]"
                  >
                    4 дня
                  </p> */}
                                </span>
                                <span className="flex flex-row justify-between">
                                    <p className="text-[#1B1C1F] text-base font-bold left-5">
                                        {item.price}сом/{item.unit}
                                    </p>
                                    <p className="text-[#1B1C1F] text-base font-medium leading-5">
                                        {item.cleaning_area}
                                        {item.unit}
                                    </p>
                                    <div className="flex flex-row items-center gap-[6px]">
                                        <p className="text-[#1B1C1F] text-base font-semibold leading-6">
                                            {item.price * item.cleaning_area}
                                        </p>
                                        <Image src={Som} alt={"som"} />
                                    </div>
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>
            <div className="border-b py-6">
                <div className="flex flex-row justify-between items-center gap-6 mb-[10px]">
                    <div className="flex flex-row items-center gap-1 flex-1">
                        <Icon
                            icon={"/calendar_icon.svg"}
                            width={24}
                            height={24}
                        />
                        <p className="text-[#767E8C] font-medium text-sm">
                            {t("dateOfService")}
                        </p>
                    </div>
                    <div className="flex-1 flex justify-end">
                        <p className="text-[#000000] text-base">
                            {reservation?.date_time_of_cleaning
                                ? formatToCustomString(
                                      reservation?.date_time_of_cleaning
                                  )
                                : ""}
                        </p>
                    </div>
                </div>
                <div className="flex flex-row justify-between items-center gap-6 mb-[10px]">
                    <div className="flex flex-row items-center gap-1 flex-1">
                        <Icon icon={"/time_icon.svg"} width={24} height={24} />
                        <p className="text-[#767E8C] font-medium text-sm">
                            {t("cleaningTime")}
                        </p>
                    </div>
                    <p className="text-[#000000] text-base">5 {t("hours")}</p>
                </div>
                <div className="flex flex-row justify-between items-center gap-6 mb-[10px]">
                    <div className="flex flex-row items-center gap-1 flex-1">
                        <Icon
                            icon={"/regularyty_icon.svg"}
                            width={24}
                            height={24}
                        />
                        <p className="text-[#767E8C] font-medium text-sm">
                            {t("regularity")}
                        </p>
                    </div>
                    <div className="flex flex-1 justify-end">
                        <p className="text-[#000000] text-base font-normal leading-[21px]">
                            {formatPeriod(
                                reservation?.regularity,
                                currentLocale
                            )}
                        </p>
                    </div>
                </div>
            </div>
            <div className="flex flex-row justify-between gap-6 py-6 border-b">
                <div className="flex flex-row  pb-3 gap-1 flex-1">
                    <Icon icon={"/payment_icon.svg"} width={24} height={24} />
                    <p className="text-[#767E8C] font-medium text-sm">
                        {t("paymentMethod")}
                    </p>
                </div>
                <div>
                    <div>
                        {reservation?.payment_method === null ? null : (
                            <p className="text-[#000000] text-base font-normal leading-[21px]">
                                {reservation?.payment_method === "in_cash"
                                    ? t("cash")
                                    : t("byCardOnline")}
                            </p>
                        )}
                    </div>
                </div>
            </div>
            {reservation?.address ? (
                <div className="flex flex-row justify-between items-start gap-6 py-6">
                    <div className="flex flex-row  pb-3 gap-1 items-end">
                        <Icon
                            icon={"/location_reservation_icon.svg"}
                            width={42}
                            height={42}
                        />
                        <p className="text-[#767E8C] font-medium text-sm">
                            {t("address")}
                        </p>
                    </div>

                    <div className="text-[#000000] text-base font-normal leading-[21px]">
                        <span className="flex flex-col gap-[6px] text-base text-[#000000]">
                            <p>
                                {reservation?.address?.city.name},{" "}
                                {reservation?.address?.address}
                            </p>
                            <span className="flex flex-row gap-1">
                                <p>{t("house")}:</p>
                                <p>{reservation?.address?.house_number}</p>
                                <p>{t("apt")}:</p>
                                <p>
                                    {reservation?.address?.number_of_apartments}
                                </p>
                            </span>
                            {reservation?.contact_person && (
                                <>
                                    <span className="flex flex-row gap-1">
                                        <p>{t("contactPerson")} - </p>
                                        <p>
                                            {
                                                reservation?.contact_person
                                                    ?.contact_person
                                            }{" "}
                                            <b className="text-[#17183B]">
                                                {
                                                    reservation?.contact_person
                                                        ?.middle_name
                                                }
                                            </b>
                                        </p>
                                    </span>
                                    <span className="flex flex-row gap-1">
                                        <p>{t("phoneNumber")} - </p>
                                        <p>
                                            {
                                                reservation?.contact_person
                                                    ?.contact_person
                                            }{" "}
                                            <b className="text-[#17183B]">+
                                                {
                                                    reservation?.contact_person
                                                        ?.phone
                                                }
                                            </b>
                                        </p>
                                    </span>
                                </>
                            )}
                        </span>
                    </div>
                </div>
            ) : null}

            <div className="flex  flex-row border-y py-5 w-full">
                <div className="flex flex-row justify-between gap-3 w-full">
                    <input
                        placeholder={t("promoCode")}
                        className="flex w-[70%] tablet:w-full mobile:w-full flex-1 border text-base text-[#767E8C] rounded-[10px] py-[12px] px-[18px] border-[#E0E5ED]"
                    />
                    <button className="bg-black-100 flex-1 py-[15px] px-[23px] rounded-[100px] text-white hover:bg-white hover:text-black-100 transition duration-300">
                        {t("apply")}
                    </button>
                </div>
            </div>
            <div className="flex flex-row justify-between mt-5 items-center">
                <h3 className="text-[#000000] text-2xl leading-9 font-bold">
                    {t("forPayment")}
                </h3>
                <div className="flex flex-row gap-[6px]">
                    <p className="text-[#000000] text-xl leading-5 font-semibold">
                        <p>
                            {totalCleaningAreaPrice > 0
                                ? totalCleaningAreaPrice
                                : "0"}
                        </p>
                    </p>
                    <Image src={Som} alt={"som"} />
                </div>
            </div>
        </div>
    );
}
