import SomCurrencyIcon from "@/app/[locale]/icons/SomCurrencyIcon";
import { formatDateTimeLoc } from "@/utls/formatDateTimeLoc";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { OrderType } from "../../appeal/types";

interface DetailAppealReservation {
  data: OrderType | undefined;
  setIsDetailReservationOpen: (e: boolean) => void;
  isDetailReservationOpen: boolean;
}

export default function DetailAppealReservation({ data, setIsDetailReservationOpen, isDetailReservationOpen }: DetailAppealReservation) {

  const t = useTranslations();
  const locale = useLocale();

  return (
    <div
      className={`absolute top-0 right-0 h-full bg-[#F3F6FB] z-40 transition-transform duration-300 ease-in-out shadow-lg border-l border-gray-200 ${isDetailReservationOpen ? "translate-x-0" : "translate-x-full hidden"
        }`}
      style={{ width: "45%", minWidth: "300px" }}
    >
      <div className="flex p-4 relative">
        <button onClick={() => setIsDetailReservationOpen(false)} className="absolute left-[-10px]">
          <Image
            src="/cancel_gray.svg"
            width={24}
            height={24}
            alt={t("close")}
          />
        </button>
        <p className="text-[#000000] text-xl font-medium">{t("reservationDetails")}</p>
      </div>

      <div className="flex items-center gap-2 border-b p-4">
        <Image
          src={data?.reservation.company.logo || "/preview_logo_image.png"}
          alt="company logo"
          width={64}
          height={64}
          className="rounded-full border border-[#C9C9C9]"
        />
        <p className="font-medium text-xl text-[#1C1C1C]">
          {data?.reservation.company.name}
        </p>
      </div>

      <div className="p-4 flex flex-col gap-6 overflow-y-auto h-full">
        <div className="border-b pb-4">
          <div className="flex flex-wrap gap-2 justify-between items-center mb-3">
            <div className="flex items-center gap-2">
              <Image src="/calendar_icon.svg" alt="calendar" width={24} height={24} />
              <span className="text-sm text-[#767E8C]">{t("dateOfService")}</span>
            </div>
            <span className="text-base text-black">
              {formatDateTimeLoc(data?.reservation.date_time_of_cleaning || "", locale)}
            </span>
          </div>

          <div className="flex flex-wrap gap-2 justify-between items-center mb-3">
            <div className="flex items-center gap-2">
              <Image src="/time_icon.svg" alt="time" width={24} height={24} />
              <span className="text-sm text-[#767E8C]">{t("difficultyFactor")}</span>
            </div>
            <p className="text-base text-black">
              {data?.reservation.reservation_services?.[0]?.complexity_factor !== null &&
                data?.reservation.reservation_services?.[0]?.complexity_factor !== undefined &&
                data?.reservation.reservation_services?.[0]?.complexity_factor !== 0
                ? `${data.reservation.reservation_services[0].complexity_factor}%`
                : "-"}
            </p>
          </div>
        </div>

        <div className="flex justify-between items-center">
          <h3 className="text-2xl font-semibold text-black tablet:text-lg">{t("forPayment")}</h3>
          <div className="flex items-center gap-1">
            <span className="text-xl tablet:text-lg font-medium text-black">
              {data?.reservation.price}
            </span>
            <SomCurrencyIcon />
          </div>
        </div>
      </div>
    </div>
  );
}
