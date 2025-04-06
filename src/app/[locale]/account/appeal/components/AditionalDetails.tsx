import { User } from "../Appeal";
import { ReservationItemType } from "../Table";

type CompanyType = {
  data: ReservationItemType | null;
  user?: User;
};

export const AditionalDetails = ({ data }: CompanyType) => {
  return (
    <div className="px-6 py-8 mobile:pb-3 flex mobile:flex-col">
      <div className="flex pb-9  mobile:pb-3 mobile:flex-col">
        <div className="flex flex-col gap-6 border-r mobile:border-r-0 mobile:pb-3 pr-8 pb-8 min-w-[270px]">
          <div>
            <p className="text-xl font-medium text-[#1B1C1F]">
              Инвентарь {data?.id}
            </p>
            <p className="flex items-center gap-1 text-[#767E8C] text-base font-normal mt-3">
              <input className="w-[18px] h-[18px]" type="checkbox" />У меня нет
              швабры и ведра
            </p>
            <p className="flex items-center gap-1 text-[#767E8C] text-base font-normal mt-3">
              <input className="w-[18px] h-[18px]" type="checkbox" />У меня нет
              пылесоса
            </p>
          </div>
          <div>
            <p className="text-xl font-medium text-[#1B1C1F]">Исполнитель</p>
            <p className="flex items-center gap-1 text-[#767E8C] text-base font-normal mt-3">
              <input className="w-[18px] h-[18px]" type="checkbox" />
              Против мужчины на уборке
            </p>
          </div>
          <div>
            <p className="text-xl font-medium text-[#1B1C1F]">Животные</p>
            <p className="flex items-center gap-1 text-[#767E8C] text-base font-normal mt-3">
              <input className="w-[18px] h-[18px]" type="checkbox" />У меня нет
              кота
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-6 border-r mobile:border-r-0 px-8 mobile:px-0 pb-8 mobile:pb-3 mobile:border-t mobile:pt-3">
          <div>
            <p className="text-base text-[#000000] font-medium">
              Комментарий клиента
            </p>
            <p className="text-sm text-[#667085] font-medium mt-3">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. In sit
              arcu aliquet ut dui egestas.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-6 px-8 mobile:px-0 pb-8 mobile:pb-0 mobile:border-t mobile:pt-3">
          <div>
            <p className="text-base text-[#000000] font-medium">
              Комментарий исполнителя
            </p>
            <p className="text-sm text-[#667085] font-medium mt-3">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. In sit
              arcu aliquet ut dui egestas.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
