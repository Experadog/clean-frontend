"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import React, { useEffect, useState } from "react";
import { api } from "@/app/axios";
import { RegularityEnums } from "@/app/types";
import { changeStateServiceApi, createReservationServiceApi } from "../api/api";
import { CategoryType } from "@/app/company-list/types";
import {
  ReservationServiceData,
  RoomType,
  ServiceType,
  StateService,
} from "../types";

export default function Services() {
  const [reservationId, setReservationId] = useState<string | null>(null);
  useEffect(() => {
    const data = localStorage.getItem("reservationId");
    setReservationId(data);
  }, []);

  const [companyId, setCompanyId] = useState<string | null>(null);
  useEffect(() => {
    const data = localStorage.getItem("companyId");
    setCompanyId(data);
  }, []);
  const [categoryId, setCategory] = useState<number | null>(null);
  const [serviceId, setService] = useState<undefined | number>();
  const [area, setArea] = useState<number>();
  const AREAS = [40, 50, 60, 70, 80, 90, 100, 110, 120];

  const [type_of_room, setTypeRoom] = useState<number | null>(null);
  const [regularity, setRegularity] = useState<string | null>(null);
  const [date_time_of_cleaning, setDate_time_of_cleaning] = useState<
    string | null
  >(null);
  const [time, setTime] = useState<string>();

  const queryClient = useQueryClient();

  const roomTypes = useQuery({
    queryKey: ["rooms-types"],
    queryFn: () => api.get("/directories/typs-of-rooms/"),
    select: (data) => data.data,
  });

  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: () => api.get(`/companies/${companyId}/categories/`),
    select: (data) => data.data,
  });

  const services = useQuery({
    queryKey: ["services"],
    queryFn: () =>
      api.get(`/companies/${companyId}/company-services/`, {
        params: { category_id: categoryId },
      }),
    select: (data) => data.data,
  });

  const { mutate } = useMutation({
    mutationKey: ["state-service"],
    mutationFn: () =>
      changeStateServiceApi(
        {
          type_of_room: type_of_room,
          regularity: regularity,
          date_time_of_cleaning: date_time_of_cleaning,
        } as unknown as StateService,
        Number(reservationId)
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["reservation-id"],
      });
    },
  });

  const onChangeDate = (event: React.ChangeEvent<HTMLInputElement>) => {
    const dateValue = event.target.value;
    const dateObject = new Date(dateValue);
    const isoString = dateObject.toISOString();
    setDate_time_of_cleaning(isoString);
    const time = new Date(isoString).toLocaleTimeString("ky-KG", {
      hour: "2-digit",
      minute: "2-digit",
    });
    setTime(time);
  };

  const createReservationService = useMutation({
    mutationKey: [],
    mutationFn: () =>
      createReservationServiceApi(Number(reservationId), {
        service: serviceId,
        cleaning_area: area,
      } as ReservationServiceData),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["reservation-id"],
      });
    },
  });

  useEffect(() => {
    if (type_of_room || regularity || date_time_of_cleaning) {
      mutate();
    }
  }, [date_time_of_cleaning, mutate, regularity, type_of_room]);

  useEffect(() => {
    if (area && serviceId) {
      createReservationService.mutate();
    }
  }, [area, serviceId]);

  const onGetCategory = (id: number) => {
    setCategory(id);
    queryClient.invalidateQueries({
      queryKey: ["services"],
    });
  };

  const onChangeRegularity = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setRegularity(e.target.value);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col pt-[43px] pb-[24px] gap-3">
        <p className="text-sm font-[#1B1C1F]">
          Шаг 1. Выберите сведения об услуге.
        </p>
        <h2 className="text-2xl text-[#1B1C1F] font-semibold">
          Детали вашего бронирования
        </h2>
      </div>
      <div className="bg-sky-700 rounded-[16px] p-[32px]">
        <form className="flex flex-col gap-5">
          <div className="flex flex-row gap-6">
            <div className="flex flex-col">
              <label className="block mb-2 text-sm font-normal text-[#1B1C1F]">
                Дата и время уборки
              </label>
              <div className="flex gap-6">
                <input
                  type="date"
                  onChange={onChangeDate}
                  id="first_name"
                  className="bg-white border  text-base text-[#000000] rounded-[10px] px-[18px] py-[14px]"
                  placeholder="John"
                  required
                />
                <input
                  type="text"
                  value={time}
                  className="bg-white border  text-base text-[#767E8C] rounded-[10px] px-[18px] py-[14px]"
                  placeholder="John"
                  required
                />
              </div>
            </div>
            <div className="flex flex-col">
              <label className="block mb-2 text-sm font-normal text-[#1B1C1F]">
                Регулярность
              </label>
              <div className="flex gap-6">
                <select
                  onChange={onChangeRegularity}
                  className="bg-white border h-[50px] border-[#E0E5ED] rounded-[10px] px-[18px] py-[14px] mr-2"
                >
                  <option value={"every_eight_weeks"}>
                    {RegularityEnums.every_eight_weeks}
                  </option>
                  <option value={"every_four_weeks"}>
                    {RegularityEnums.every_four_weeks}
                  </option>
                  <option value={"every_six_weeks"}>
                    {RegularityEnums.every_six_weeks}
                  </option>
                  <option value={"every_three_weeks"}>
                    {RegularityEnums.every_eight_weeks}
                  </option>
                  <option value={"every_two_weeks"}>
                    {RegularityEnums.every_two_weeks}
                  </option>
                  <option value={"weekly_cleaning"}>
                    {RegularityEnums.weekly_cleaning}
                  </option>
                  <option value={"one_time_cleaning"}>
                    {RegularityEnums.one_time_cleaning}
                  </option>
                </select>
              </div>
            </div>
          </div>
          <div className="flex flex-col">
            <h4 className="text-[#1B1C1F] text-sm font-normal">
              Тип помещения
            </h4>

            <div className="grid grid-cols-5 pt-3 gap-2">
              {roomTypes.data?.results.map((room: RoomType) => {
                return (
                  <div
                    onClick={() => setTypeRoom(Number(room.id))}
                    className={`flex justify-center cursor-pointer ${
                      room.id === type_of_room
                        ? "bg-[#E9F4FE] border border-[#0162DD]"
                        : "bg-white border"
                    } rounded-[100px] border border-[#E0E5ED] py-4 px-[42px]`}
                    key={room.id}
                  >
                    {room.name_ru}
                  </div>
                );
              })}
              <input
                type="text"
                className="bg-white border  text-base text-[#767E8C] rounded-[10px] px-[18px] py-[14px]"
                placeholder="Другое"
                required
                onChange={(e) => setDate_time_of_cleaning(e.target.value)}
              />
            </div>
          </div>
        </form>
      </div>
      <div className="bg-sky-700 rounded-[16px] p-[32px]">
        <form className="flex flex-col gap-5">
          <div className="flex flex-row gap-6 border-b">
            <div className="flex flex-col">
              <label className="block mb-2 text-sm font-normal text-[#1B1C1F]">
                Выберите услугу
              </label>
              <div className="grid grid-cols-6 gap-6 mb-8 mt-3">
                {categories?.data?.results.map((category: CategoryType) => {
                  return (
                    <div
                      onClick={() => onGetCategory(category.id)}
                      key={category.id}
                      className={`${
                        category.id === categoryId
                          ? "bg-[#E9F4FE] border border-[#0162DD]"
                          : "bg-white border border-white"
                      }   cursor-pointer rounded-[7px] flex flex-col justify-center gap-3 items-center px-9 py-6`}
                    >
                      <img src={category.icon} height={44} alt="icon" />
                      <h4 className="text-[#000000] font-medium text-center">
                        {category.name_ru}
                      </h4>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="flex flex-col">
            {categoryId ? (
              <>
                <h4 className="text-[#1B1C1F] text-sm font-normal">
                  Какую уборку вы хотите?
                </h4>

                <div className="grid grid-cols-5 mt-4 gap-2">
                  {services?.data?.results.map((service: ServiceType) => {
                    return (
                      <div
                        onClick={() => setService(service.id)}
                        key={service.id}
                        className={`${
                          serviceId === service.id
                            ? "border border-[#0162DD]"
                            : "bg-[#FFFFFF] border border-white"
                        } cursor-pointer rounded-[7px] flex flex-col justify-center items-center px-8 py-3`}
                      >
                        <img src={service.icon} height={44} alt="icon" />

                        <h4 className="text-[#000000] font-medium text-center py-3">
                          {service.service}
                        </h4>
                        <p className="text-xs font-semibold text-[#000000] border-t border-[#ABABAB] py-3">
                          {service.price}/{service.unit}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : null}
          </div>
          {serviceId ? (
            <div className="flex flex-col">
              <h4 className="text-[#1B1C1F] text-sm font-normal">
                Вы можете выбрать или указать точный площадь для уборки
              </h4>

              <div className="flex flex-row pt-3 gap-2">
                {AREAS.map((item) => {
                  return (
                    <div
                      onClick={() => setArea(item)}
                      className={`flex justify-center text-[#767E8C] cursor-pointer py-[15.5px] px-4 ${
                        item === area
                          ? "bg-[#E9F4FE] border border-[#0162DD]"
                          : "bg-white border"
                      } rounded-[10px] border border-[#E0E5ED]`}
                      key={item}
                    >
                      {item}
                    </div>
                  );
                })}
                <input
                  type="text"
                  className="bg-white border  text-base text-[#767E8C] rounded-[10px] px-4 py-[15,5]"
                  placeholder="Другое"
                  required
                  value={area}
                  onChange={(e) => setArea(Number(e.target.value))}
                />
              </div>
            </div>
          ) : null}
        </form>
      </div>
    </div>
  );
}
