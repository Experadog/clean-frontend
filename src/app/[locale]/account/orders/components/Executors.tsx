import { User } from "../Orders";
import { ReservationItemType } from "../Table";

type CompanyType = {
  data: ReservationItemType | null;
  user: User;
};

export const Executors = ({ data, user }: CompanyType) => {
  console.log(data,user)
  return (
    <div className="px-6 py-8 flex">
      исполнители
    </div>
  );
};
