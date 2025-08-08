import SomCurrencyIcon from "@/app/[locale]/icons/SomCurrencyIcon";
import { PaymentEnum } from "@/app/types";
import Icon from "@/components/UI/icon/icon";
import { useReservationContext } from "@/Context/ReservationContext";
import { Locale } from "@/i18n/routing";
import {
    formatPeriod,
    formatPhoneNumber,
    formatToCustomString,
    PeriodKey,
} from "@/utls";
import Cookies from "js-cookie";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ContactType } from "../../types";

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
            address_contact_persons: ContactType[];
        };
    };
};

export default function DetailReservation({ reservation }: ReservationType) {
    const [stars] = useState([1, 2, 3, 4, 5]);
    const t = useTranslations();
    const params = useParams();
    const currentLocale = params.locale as Locale;
    const locale = useLocale(); // Надежный способ получения языка
    const { totalCleaningAreaPrice } = useReservationContext();

    const onNavigate = (slug: string, id: number) => {
        const domain = window.location.hostname.includes("localhost")
            ? `${slug}.localhost:3000`
            : `${slug}.clean.kg`;

        const url = `${window.location.protocol}//${domain}/${locale}`;

        const cookieOptions = {
            path: "/",
            expires: 7,
            domain: window.location.hostname.includes("localhost")
                ? undefined
                : ".clean.kg",
        };

        Cookies.set("companyId", String(id), cookieOptions);
        // localStorage.setItem("companyId", JSON.stringify(id));

        window.location.href = url;
    };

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

    const rawLocale = params.locale;
    const allowedLocales = ["ru", "en", "ky"] as const;

    function isLocale(
        value: unknown
    ): value is (typeof allowedLocales)[number] {
        return (
            typeof value === "string" &&
            (allowedLocales as readonly string[]).includes(value)
        );
    }

    const locale2 =
        typeof rawLocale === "string" && isLocale(rawLocale) ? rawLocale : "ru";

    return (
        <div className="flex flex-col justify-between bg-[#F3F6FB] tablet:w-full mobile:w-full rounded-[16px] tablet:rounded-t-none mobile:h-[90vh] tablet:h-[90vh] mobile:rounded-t-none p-6 overflow-y-auto">
            <div>
                <h2 className="text-xl text-[#000000] font-medium">
                    {t("reservationDetails")}
                </h2>
                <div className="py-[27px]">
                    <div className="flex flex-row gap-2">
                        <div
                            onClick={() =>
                                onNavigate(
                                    reservation?.company.slug,
                                    reservation?.company.id
                                )
                            }
                            className="flex items-center justify-center border-2 border-[#C9C9C9] h-16 w-16 rounded-full overflow-hidden cursor-pointer"
                        >
                            <Image
                                src={reservation?.company.logo}
                                width={64}
                                height={64}
                                alt="logo"
                                className="rounded-full w-16 h-16 object-cover"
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
                <div className="flex flex-col gap-5 mt-2">
                    {reservation?.reservation_services.map((item) => {
                        return (
                            <div className="flex flex-col gap-1" key={item.id}>
                                <div className="flex flex-row justify-between">
                                    <p
                                        key={item.id}
                                        className="text-base font-normal text-[#1B1C1F]"
                                    >
                                        {item.service[
                                            `name_${currentLocale}`
                                        ] || item.service.name_ky}
                                    </p>
                                </div>
                                <div className="flex flex-row justify-between">
                                    <p className="text-[#1B1C1F] text-base font-semibold left-5">
                                        {item.price}сом/{renderUnit(item.unit)}
                                    </p>
                                    <div className="flex justify-between w-[39%] items-center">
                                        <p className="text-[#1B1C1F] text-base font-medium leading-5">
                                            {item.cleaning_area}
                                            {renderUnit(item.unit)}
                                        </p>
                                        <div className="flex-grow border-t border-dashed border-[#C0C0C0] mx-2"></div>

                                        <div className="flex flex-row items-center gap-[6px]">
                                            <p className="text-[#1B1C1F] text-base font-semibold leading-6">
                                                {item.price *
                                                    item.cleaning_area}
                                            </p>
                                            <SomCurrencyIcon />
                                        </div>
                                    </div>
                                </div>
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
                                      reservation?.date_time_of_cleaning, locale2
                                  )
                                : ""}
                        </p>
                    </div>
                </div>
                <div className="flex flex-row justify-between items-center gap-6 mb-[10px]">
                    <div className="flex flex-row items-center gap-1 flex-1">
                        <Icon icon={"/time_icon.svg"} width={23} height={23} />
                        <p className="text-[#767E8C] font-medium text-sm">
                            {t("cleaningTime")}
                        </p>
                    </div>
                    <p className="text-[#000000] text-base">5 {t("hours")}</p>
                </div>
                <div className="flex flex-row justify-between items-center gap-6 mb-[10px]">
                    <div className="flex flex-row items-center gap-1 flex-1 pl-0.5">
                        <Icon
                            icon={"/regularity_icon.svg"}
                            width={19}
                            height={19}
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
                <div className="flex flex-row pb-3 gap-1 flex-1 items-center">
                    <Icon
                        icon={"/payment_icon.svg"}
                        width={22}
                        height={22}
                        className="shrink-0"
                    />
                    <p className="text-[#767E8C] font-medium text-sm">
                        {t("paymentMethod")}
                    </p>
                </div>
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
            {reservation?.address ? (
                <div className="flex flex-row justify-between items-start gap-6 py-6">
                    <div className="flex flex-row gap-1 items-center">
                        <Icon
                            icon={"/location_reservation_icon.svg"}
                            width={24}
                            height={24}
                            className="shrink-0"
                        />
                        <p className="text-[#767E8C] font-medium text-sm">
                            {t("address")}
                        </p>
                    </div>

                    <div className="text-[#000000] text-base font-normal leading-[21px]">
                        <div className="flex flex-col items-end gap-[6px] text-base text-[#000000] text-right">
                            <p>
                                {reservation?.address?.city.name}, {t("street")}
                                {reservation?.address?.address}
                            </p>

                            <span className="flex flex-row gap-1 justify-end">
                                <p>{t("house")}:</p>
                                <p>№{reservation?.address?.house_number},</p>
                                <p>{t("apartment")}</p>
                                <p>
                                    №
                                    {reservation?.address?.number_of_apartments}
                                </p>
                            </span>

                            <div className="flex flex-col gap-[6px] text-base text-[#000000] items-end text-right">
                                <span className="font-normal flex justify-end flex-wrap">
                                    <p>{t("contactPerson")} - </p>
                                    {reservation.address
                                        ?.address_contact_persons?.length >
                                    0 ? (
                                        <ul className="list-none ml-2">
                                            {reservation.address.address_contact_persons.map(
                                                (person, idx) => (
                                                    <li key={idx}>
                                                        {person.contact_person},{" "}
                                                        <span className="font-medium">
                                                            {person.first_name}
                                                        </span>
                                                    </li>
                                                )
                                            )}
                                        </ul>
                                    ) : (
                                        <span className="ml-1 text-gray-500">
                                            не указано
                                        </span>
                                    )}
                                </span>
                            </div>

                            <div className="flex flex-col gap-[6px] text-base text-[#000000] items-end text-right">
                                {reservation.address?.address_contact_persons
                                    ?.length > 0 ? (
                                    <div className="text-right">
                                        <p className="font-normal">
                                            {t("phoneNumber")} -{" "}
                                            <span className="font-medium">
                                                {reservation.address.address_contact_persons
                                                    .map((person) =>
                                                        formatPhoneNumber(
                                                            person.phone
                                                        )
                                                    )
                                                    .join(", ")}
                                            </span>
                                        </p>
                                    </div>
                                ) : (
                                    <p className="font-normal text-gray-500">
                                        {t("phoneNumber")} - не указано
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            ) : null}

            {/* <div className="flex  flex-row border-y py-5 w-full">
                <div className="flex flex-row justify-between gap-3 w-full">
                    <input
                        placeholder={t("promoCode")}
                        className="flex w-[70%] tablet:w-full mobile:w-full flex-1 border text-base text-[#767E8C] rounded-[10px] py-[12px] px-[18px] border-[#E0E5ED]"
                    />
                    <button className="bg-black-100 flex-1 py-[15px] px-[23px] rounded-[100px] text-white hover:bg-white hover:text-black-100 transition duration-300">
                        {t("apply")}
                    </button>
                </div>
            </div> */}
            <div className="flex flex-row justify-between mt-5 items-center">
                <h3 className="text-[#000000] text-2xl leading-9 font-semibold">
                    {t("forPayment")}
                </h3>
                <div className="flex flex-row gap-[6px]">
                    <p className="text-[#000000] text-xl leading-5 font-medium">
                        {totalCleaningAreaPrice > 0
                            ? totalCleaningAreaPrice
                            : "0"}
                    </p>
                    <SomCurrencyIcon />
                </div>
            </div>
        </div>
    );
}
