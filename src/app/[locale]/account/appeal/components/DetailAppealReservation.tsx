import SomCurrencyIcon from "@/app/[locale]/icons/SomCurrencyIcon";
import { formatDateTimeRu } from "@/utls/formatDateTimeRu";
import Image from "next/image";
import { ReservationItemType } from "../types";

interface DetailAppealReservation {
  data: ReservationItemType | null;
  setIsDetailReservationOpen: (e: boolean) => void;
  isDetailReservationOpen: boolean;
}

export default function DetailAppealReservation({ data, setIsDetailReservationOpen, isDetailReservationOpen }: DetailAppealReservation) {

  return (
    <div
      className={`absolute top-0 right-0 h-full bg-[#F3F6FB] z-40 transition-transform duration-300 ease-in-out shadow-lg border-l border-gray-200 ${isDetailReservationOpen ? "translate-x-0" : "translate-x-full hidden"
        }`}
      style={{ width: "45%", minWidth: "290px" }}
    >
      <div className="flex p-4 border-b bg-[#F8F9FD] relative">
        <button onClick={() => setIsDetailReservationOpen(false)} className="absolute left-[-10px]">
          <Image
            src="/cancel_gray.svg"
            width={24}
            height={24}
            alt="Закрыть"
          />
        </button>
        <h2>Детали бронирования</h2>
      </div>

      <div className="p-7 flex flex-col gap-6 overflow-y-auto h-full">
        <div className="border-b pb-4">
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center gap-2">
              <Image src="/calendar_icon.svg" alt="calendar" width={24} height={24} />
              <span className="text-sm text-[#767E8C]">Дата услуги</span>
            </div>
            <span className="text-base text-black">
              {formatDateTimeRu(data?.date_time_of_cleaning || "")}
            </span>
          </div>

          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center gap-2">
              <Image src="/time_icon.svg" alt="time" width={24} height={24} />
              <span className="text-sm text-[#767E8C]">Коэффициент сложности</span>
            </div>
            <span className="text-base text-black">—</span>
          </div>
        </div>

        <div className="flex justify-between items-center">
          <h3 className="text-2xl font-semibold text-black">К оплате</h3>
          <div className="flex items-center gap-1">
            <span className="text-xl font-medium text-black">
              {/* {data?.price ? Math.round(data.price) : 0} */}
            </span>
            <SomCurrencyIcon />
          </div>
        </div>
      </div>
    </div>
  );
}
