"use client";
import React, { useEffect, useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addAdditionally, getAdditional } from "../api/api";
import { AdditionalType, Locale } from "../types";
import { useReservationContext } from "@/Context/ReservationContext";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import debounce from "lodash.debounce";

export default function Other() {
    const queryClient = useQueryClient();
    const t = useTranslations();
    const params = useParams();
    const currentLocale = params.locale as Locale;

    const {
        additionally,
        setAdditionally,
        additionalInformation,
        setAdditionalInformation,
    } = useReservationContext();

    const { data } = useQuery({
        queryKey: ["additional"],
        queryFn: () => getAdditional(),
        select: (data) => data.data,
    });

    const { mutate } = useMutation({
        mutationKey: ["onHanAdditionall"],
        mutationFn: () =>
            addAdditionally({
                additionally: additionally,
                additional_information: additionalInformation,
            }),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["reservationId"],
            });
        },
    });

    const onHanAdditionall = (id: number) => {
        /* @ts-expect-error: Unreachable code error */
        setAdditionally((prevSelectedIds) => {
            if (prevSelectedIds.includes(id)) {
                return prevSelectedIds.filter(
                    (selectedId: number) => selectedId !== id
                );
            } else {
                mutate();

                return [...prevSelectedIds, id];
            }
        });
    };

    const debouncedMutate = useMemo(() => debounce(mutate, 500), [mutate]);

    const handlerAdditionalInformation = (value: string) => {
        setAdditionalInformation(value);
        debouncedMutate();
    };

    useEffect(() => {
        return () => {
            debouncedMutate.cancel();
        };
    }, [debouncedMutate]);

    return (
        <div className="flex flex-col gap-6 mb-[100px]">
            <div className="flex flex-col pt-[43px] pb-[24px] gap-3">
                <p className="text-sm font-[#1B1C1F]">{t("step5")}</p>
                <h2 className="text-2xl text-[#1B1C1F] font-semibold">
                    {t("fillDetails")}
                </h2>
            </div>
            <div className="bg-sky-700 rounded-[16px] p-[32px]">
                <p className="text-[#767E8C] text-base leading-[18px] text-normal">
                    {t("youTheSpecialists")}
                </p>
                <form className="flex flex-col justify-between mt-8">
                    <div className="flex flex-row flex-wrap mobile:flex-col gap-8 justify-between">
                        {data?.results.map(
                            (additional: AdditionalType, key: number) => {
                                return (
                                    <div
                                        key={key}
                                        className="flex flex-col tablet:w-1/2 w-1/3 mobile:w-full gap-3"
                                    >
                                        <label className="text-[#1B1C1F] font-medium">
                                            {additional[
                                                `name_${currentLocale}`
                                            ] ?? additional.name_ru}
                                        </label>
                                        <div className="flex flex-col gap-2">
                                            {additional.selections.map(
                                                (child) => {
                                                    return (
                                                        <div
                                                            className="flex flex-row items-center gap-2"
                                                            key={child.id}
                                                        >
                                                            <input
                                                                type="checkbox"
                                                                onChange={() =>
                                                                    onHanAdditionall(
                                                                        child.id
                                                                    )
                                                                }
                                                            />
                                                            <p className="text-base text-[#767E8C]">
                                                                {child[
                                                                    `name_${currentLocale}`
                                                                ] ??
                                                                    child.name_ru}
                                                            </p>
                                                        </div>
                                                    );
                                                }
                                            )}
                                        </div>
                                    </div>
                                );
                            }
                        )}
                    </div>

                    <div className="mt-[63px]">
                        <label className="text-sm text-[#1B1C1F] font-normal my-2">
                            {t("additionalInformation")}
                        </label>
                        <textarea
                            onChange={(e) =>
                                handlerAdditionalInformation(e.target.value)
                            }
                            className="w-full rounded-[10px] text-base h-[239px] py-4 px-[18px] text-[#767E8C]"
                            placeholder={t("includeNotesHere")}
                        />
                    </div>
                </form>
            </div>
        </div>
    );
}
