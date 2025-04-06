import { User } from "../Appeal";
import { ReservationItemType } from "../Table";
import { useReservationContext } from "@/Context/ReservationContext";

type CompanyType = {
  data: ReservationItemType | null;
  user: User;
};

export const ClientInfo = ({ data, user }: CompanyType) => {
  const { address } = useReservationContext();

  return (
    <div className="px-6 py-8 flex mobile:flex-col">
      <div className="flex flex-col gap-6 border-r mobile:border-none pr-8 pb-8">
        <div>
          <p className="text-base text-[#767E8C]">ФИО</p>
          <p className="text-[#535353] text-base capitalize">
            {user.first_name} {user.last_name}
          </p>
        </div>
        <div>
          <p className="text-base text-[#767E8C]">Email</p>
          <p>{user.email ? user.email : "-"}</p>
        </div>
        <div>
          <div className="flex gap-[100px]">
            <p className="text-base text-[#767E8C]">Телефон</p>
            <p className="flex items-center gap-2">
              <input className="w-[18px] h-[18px]" type="checkbox" />
              Whatsapp
            </p>
          </div>
          <p>+{user.phone}</p>
        </div>
      </div>

      <div className="flex flex-col gap-6 border-r px-8 mobile:px-0 pb-8 mobile:pt-3 mobile:border-r-0 mobile:border-t">
        <div>
          <p className="text-base text-[#767E8C]">Адрес</p>
          <p>{address ?? "Адрес не найден"}</p>
        </div>
        <div>
          <p className="text-base text-[#767E8C]">Дополнительная информация</p>
          <p>
            {data?.additional_information
              ? data?.additional_information
              : "Отсутствует"}
          </p>
        </div>
      </div>
    </div>
  );
};
