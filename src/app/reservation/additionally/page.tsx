"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import React, { useEffect, useState } from "react";
import { addAdditionally, getAdditional } from "../api/api";
import { AdditionalType } from "../types";

export default function Other() {
  const [reservationId, setReservationId] = useState<string | null>(null);
  useEffect(() => {
    const data = localStorage.getItem("reservationId");
    setReservationId(data);
  }, []);
  const queryClient = useQueryClient();

  const [additionally, setAdditionally] = useState<number[]>([]);
  const [additionalInformation, setAdditionalInformation] = useState("");

  const { data } = useQuery({
    queryKey: ["additional"],
    queryFn: () => getAdditional(),
    select: (data) => data.data,
  });

  const { mutate } = useMutation({
    mutationKey: ["onHanAdditionall"],
    mutationFn: () =>
      addAdditionally(Number(reservationId), {
        additionally: additionally,
        additional_information: additionalInformation,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["reservation-id"],
      });
    },
  });

  const onHanAdditionall = (id: number) => {
    setAdditionally((prevSelectedIds) => {
      if (prevSelectedIds.includes(id)) {
        return prevSelectedIds.filter(
          (selectedId) => selectedId !== id
        ) as number[];
      } else {
        mutate();

        return [...prevSelectedIds, id] as never;
      }
    });
  };

  const handlerAdditionalInformation = (value: string) => {
    setAdditionalInformation(value);
    mutate();
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col pt-[43px] pb-[24px] gap-3">
        <p className="text-sm font-[#1B1C1F]">
          Шаг 5. Дополнительная информация
        </p>
        <h2 className="text-2xl text-[#1B1C1F] font-semibold">
          Заполните дополнительные детали
        </h2>
      </div>
      <div className="bg-sky-700 rounded-[16px] p-[32px]">
        <p className="text-[#767E8C] text-base leading-[18px] text-normal">
          Вы можете зполнить эти поля чтобы специалнисты были в полном готове
          или же можете пропустить эти вопросы
        </p>
        <form className="flex flex-col justify-between mt-8">
          <div className="flex flex-row justify-between">
            {data?.results.map((additional: AdditionalType, key: number) => {
              return (
                <div key={key} className="flex flex-col gap-3">
                  <label className="text-[#1B1C1F] font-medium">
                    {additional.name_ru}
                  </label>
                  <div className="flex flex-col gap-2">
                    {additional.selections.map((child) => {
                      return (
                        <div
                          className="flex flex-row items-center gap-2"
                          key={child.id}
                        >
                          <input
                            type="checkbox"
                            onChange={() => onHanAdditionall(child.id)}
                          />
                          <p className="text-base text-[#767E8C]">
                            {child.name_ru}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-[63px]">
            <label className="text-sm text-[#1B1C1F] font-normal my-2">
              Дополнительная иноформация
            </label>
            <textarea
              onChange={(e) => handlerAdditionalInformation(e.target.value)}
              className="w-full rounded-[10px] text-base h-[239px] py-4 px-[18px] text-[#767E8C]"
              placeholder="Включите сюда примечания, такие как коды доступа, инструкции по парковке"
            />
          </div>
        </form>
      </div>
    </div>
  );
}
