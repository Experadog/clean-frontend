"use client";
import React, { useEffect } from "react";
import { PaymentEnum } from "@/app/types";
import { useMutation } from "@tanstack/react-query";
// import { addPaymentApi } from "../api/api";
import { useReservationContext } from "@/Context/ReservationContext";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import { Locale } from "../../types";
import { addAdditionally, addPaymentApi } from "../../api/api";

export default function Payment() {
    const t = useTranslations();
    const params = useParams();
    const currentLocale = params.locale as Locale;
    const {
        payment,
        setPayment,
        acceptance,
        setAcceptance,
        agreement,
        setAgreement,
        additionally
    } = useReservationContext();

    const PAYMENT_LIST = [
        {
            payment: PaymentEnum.in_cash,
            name_ru: "Наличные",
            name_ky: "Накталай акча",
            name_en: "Cash",
        },
        {
            payment: PaymentEnum.bank_card,
            name_ru: "Картой/Онлайн",
            name_ky: "Карта/Онлайн аркылуу",
            name_en: "By card/Online",
        },
    ];

    useEffect(() => {
        if (!payment) {
            setPayment(PAYMENT_LIST[0]?.payment);
        }
    }, [payment]);

    const { mutate } = useMutation({
        mutationFn: () =>
            addAdditionally({
                additionally: additionally,
                payment_method: payment,
                acceptance: acceptance,
                agreement: agreement,
            }),
    });

    const onHandlerPayment = (value: PaymentEnum) => {
        setPayment(value);
    };

    useEffect(() => {
        if (payment && acceptance && agreement) {
            mutate();
        }
    }, [payment, acceptance, agreement]);

    return (
        <div className="flex flex-col gap-6 pb-[80px]">
            <div className="flex flex-col gap-3">
                <h2 className="text-2xl text-[#1B1C1F] font-semibold">
                    {t("selectPaymentMethod")}
                </h2>
            </div>
            <div className="bg-sky-700 rounded-[16px]">
                <p className="font-normal text-[#767E8C] leading-[18px]">
                    {t("youCanFillIn")}
                </p>
            </div>
            <div className="flex flex-row mobile:flex-col gap-6">
                {PAYMENT_LIST.map((item, key) => {
                    const isDisabled = item.payment === PaymentEnum.bank_card;
                    return (
                        <div
                            key={key}
                            onClick={() =>
                                !isDisabled && onHandlerPayment(item.payment)
                            }
                            className={`border ${
                                payment === item.payment
                                    ? "border-[#0056CD] text-[#0056CD]"
                                    : "border-[#9A9A9A] text-[#000000]"
                            }  relative cursor-pointer rounded-2xl basis-1/2 py-[60px] ${
                                isDisabled
                                    ? "opacity-50 cursor-not-allowed"
                                    : "cursor-pointer"
                            }`}
                        >
                            <input
                                className="absolute top-[15.5px] left-[15.5px]"
                                type="radio"
                                onChange={() => onHandlerPayment(item.payment)}
                                checked={payment === item.payment}
                                disabled={isDisabled}
                            />
                            <p className="text-center">
                                {item[`name_${currentLocale}`] ?? item.name_ru}
                            </p>
                        </div>
                    );
                })}
            </div>
            <div className="flex flex-col gap-4">
                <div className="flex flew-row gap-2">
                    <input
                        onChange={(e) => setAcceptance(e.target.checked)}
                        type="checkbox"
                        checked={acceptance}
                    />
                    <p className="text-[#767E8C] text-base text-normal">
                        {t("byPlacingAnOrder")}{" "}
                    </p>
                </div>
                <div className="flex flew-row gap-2">
                    <input
                        onChange={(e) => setAgreement(e.target.checked)}
                        type="checkbox"
                        checked={agreement}
                    />
                    <p className="text-[#767E8C] text-base text-normal">
                        {t("iAgreeTo")}{" "}
                    </p>
                </div>
            </div>
        </div>
    );
}
