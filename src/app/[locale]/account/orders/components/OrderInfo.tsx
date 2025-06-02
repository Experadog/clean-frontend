import { RegularityEnums } from "@/app/types";
import { formatToCustomString } from "@/utls";
import { User } from "../Orders";
import { ReservationItemType } from "../Table";

type CompanyType = {
  data: ReservationItemType | null;
  user?: User;
};

const objectTypes: Record<number, string> = {
  1: "Квартира",
  2: "Дом",
  3: "Склад",
  4: "Офис",
  5: "Ком.здание",
  6: "Пром.помещение",
};

export const OrderInfo = ({ data }: CompanyType) => {
  return (
    <div className="px-6 py-8 flex flex-col">
      <div className="flex mobile:flex-col border-b pb-8 mobile:pb-3">
        <div className="flex flex-col gap-6 border-r mobile:border-r-0 pr-8 pb-8 mobile:pb-3">
          <div>
            <p className="text-base text-[#767E8C]">Промокод</p>
            <p className="text-[#535353] text-base capitalize">
              Нет активных промокодов
            </p>
          </div>
          <div>
            <p className="text-base text-[#767E8C]">Дата и время записи</p>
            <p>
              {data?.date_time_of_cleaning &&
                formatToCustomString(data?.date_time_of_cleaning)}
            </p>
          </div>
          <div>
            <p className="text-base text-[#767E8C]">Услуга</p>
            {data?.reservation_services.length ? (
              data?.reservation_services.map((item) => (
                <p key={item.id} className="text-[#000000]">
                  {item.service.name_ky ? item.service.name_ky : "Не выбрана"}
                </p>
              ))
            ) : (
              <p>Не выбрана</p>
            )}
          </div>
          <div>
            <p className="text-base text-[#767E8C]">Скидка</p>
            <p>0%</p>
          </div>
        </div>

        <div className="flex flex-col gap-6 border-r mobile:border-r-0 mobile:border-t mobile:px-0 mobile:pt-3 px-8 pb-8">
          <div>
            <p className="text-base text-[#767E8C]">Объем работы</p>
            <p className="flex gap-[150px]">
              {data?.reservation_services.map((item) => (
                <span key={item.id}>
                  {item.cleaning_area}
                  {item.unit}
                </span>
              ))}
              {data?.reservation_services.length ? (
                <span>
                  {data?.reservation_services?.reduce(
                    (
                      sum: number,
                      serviceItem: { cleaning_area?: number; price?: number }
                    ) => {
                      if (!serviceItem.cleaning_area || !serviceItem.price)
                        return sum;
                      return (
                        sum + serviceItem.cleaning_area * serviceItem.price
                      );
                    },
                    0
                  )}
                  С
                </span>
              ) : (
                <span>0 С</span>
              )}
            </p>
          </div>
          <div>
            <p className="text-base text-[#767E8C]">Регулярность уборки</p>
            <p>{RegularityEnums.one_time_cleaning}</p>
          </div>
          <div>
            <p className="text-base text-[#767E8C]">Тип объекта</p>
            <p>
              {data?.type_of_room
                ? objectTypes[data?.type_of_room]
                : "Не выбран"}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-6 mobile:border-t mobile:px-0 mobile:pt-3 px-8 pb-8 mobile:pb-3">
          <div>
            <p className="text-base text-[#767E8C]">
              Дополнительная информация
            </p>
            <p>
              {data?.additional_information
                ? data?.additional_information
                : "Отсутствует"}
            </p>
          </div>
        </div>
      </div>
      <div className="pt-8 mobile:pt-3">
        <p className="text-base text-[#767E8C]">Исполнители</p>
        <p>Еще не назначены</p>
      </div>
    </div>
  );
};
