import React, { useEffect, useRef } from "react";
import { RoomType } from "../../types";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import { Locale } from "@/i18n/routing";
import { useReservationContext } from "@/Context/ReservationContext";
import { deleteReservationServiceApi } from "../../api/api";
import Cookies from "js-cookie";

interface RoomTypeSelectorProps {
    roomTypes: RoomType[];
    selectedRoomType: number | null;
    setTypeRoom: (type: number) => void;
}

const RoomTypeSelector: React.FC<RoomTypeSelectorProps> = ({
    roomTypes,
    selectedRoomType,
    setTypeRoom,
}) => {
    const {
        type_of_room,
        // servicesData,
        setServicesData,
    } = useReservationContext();
    const params = useParams();
    const currentLocale = params.locale as Locale;
    const t = useTranslations();
    const isResettingRef = useRef(false); // Флаг, чтобы не запускать `resetServices` повторно

    useEffect(() => {
        if (!type_of_room) return;

        setServicesData((prev) => {
            if (prev.length === 0) {
                return [
                    {
                        id: null,
                        categoryId: null,
                        serviceId: null,
                        area: 0,
                        services: [],
                    },
                ];
            }
            return prev;
        });

        // Проверяем, не запущен ли уже процесс сброса
        if (isResettingRef.current) return;
        isResettingRef.current = true;

        const resetServices = async () => {
            const reservationId = Cookies.get("reservationId");
            if (!reservationId) {
                console.error("Ошибка: reservationId не найден в Cookies!");
                isResettingRef.current = false;
                return;
            }

            setServicesData((prev) => {
                const hasSelectedServices = prev.some(
                    (service) => service.categoryId || service.serviceId
                );
                if (!hasSelectedServices) return prev; // Если нет выбранных услуг, ничего не делаем

                // Удаляем услуги с `id`
                prev.forEach(async (service) => {
                    if (service.id) {
                        try {
                            await deleteReservationServiceApi(
                                reservationId,
                                service.id
                            );
                        } catch (error) {
                            console.error("Ошибка при удалении услуги:", error);
                        }
                    }
                });

                // Возвращаем новый массив после удаления
                return [
                    {
                        id: null,
                        categoryId: null,
                        serviceId: null,
                        area: 0,
                        services: [],
                    },
                ];
            });

            isResettingRef.current = false;
        };

        resetServices();
    }, [type_of_room]);

    return (
        <div className="flex flex-col">
            <h4 className="text-[#1B1C1F] text-sm font-normal">
                {t("roomType")}
            </h4>
            <div className="grid grid-cols-5 tablet:grid-cols-3 mobile:grid-cols-2 pt-3 gap-2">
                {roomTypes.map((room: RoomType) => (
                    <div
                        key={room.id}
                        onClick={() => setTypeRoom(Number(room.id))}
                        className={`flex flex-1 justify-center cursor-pointer ${
                            room.id === selectedRoomType
                                ? "bg-[#E9F4FE] border border-[#0162DD]"
                                : "bg-white border"
                        } rounded-[100px] border border-[#E0E5ED] py-4 px-[42px]`}
                    >
                        {room[`name_${currentLocale}`] ?? room.name_ru}
                    </div>
                ))}
                <input
                    type="text"
                    className="bg-white border text-base text-[#767E8C] rounded-[10px] px-[18px] py-[14px] w-full"
                    placeholder={t("other")}
                    required
                    onChange={(e) => setTypeRoom(Number(e.target.value))}
                />
            </div>
        </div>
    );
};

export default RoomTypeSelector;
