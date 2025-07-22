import React, { useEffect } from "react";
import Modal from "@/components/UI/Modal/Modal";
import Icon from "@/components/UI/icon/icon";
import { formatToCustomString } from "@/utls";
import { Link } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";

type ModalOrder = {
    isVisible: boolean;
    setIsVisible: (val: boolean) => void;
    dateTimeOfCleaning: string;
};

export default function ModalOrder({
    isVisible,
    setIsVisible,
    dateTimeOfCleaning,
}: ModalOrder) {
    const t = useTranslations();
    const params = useParams();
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

    const locale =
        typeof rawLocale === "string" && isLocale(rawLocale) ? rawLocale : "ru";
    useEffect(() => {
        if (isVisible) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }

        return () => {
            document.body.style.overflow = "";
        };
    }, [isVisible]);

    return (
        <Modal isVisible={isVisible} setIsVisible={setIsVisible}>
            <div className="flex flex-col items-center text-center py-16 px-6 mobile:px-0">
                <Icon width={154} height={148} icon="/order_icon.svg" />
                <h2 className="text-[#1B1C1F] pt-6 font-semibold text-[28px] tablet:text-[24px] mobile:text-[20px] text-center">
                    {t("orderSuccessfullyCompleted")}
                </h2>
                <p className="text-[#0162DD] font-semibold pt-6 pb-[6px] text-2xl tablet:text-xl mobile:text-lg">
                    {formatToCustomString(dateTimeOfCleaning, locale)}
                </p>
                <div className="w-9/12">
                    <p className="text-base tablet:text-sm mobile:text-s text-[#767E8C] mx-5 mobile:mx-0">
                        {t("cleaningHoursAfterRegistration")}
                    </p>
                    <p className="text-base tablet:text-sm mobile:text-s text-[#434343] font-medium py-6">
                        {t("youWillReminderNotification")}
                    </p>
                </div>
                <Link
                    href={`/account/appeal`}
                    className="bg-[#0162DD] text-base tablet:text-sm mobile:text-s font-medium rounded-[188px] text-white py-[19px] px-[53.5px]"
                >
                    {t("goToOrder")}
                </Link>
            </div>
        </Modal>
    );
}
