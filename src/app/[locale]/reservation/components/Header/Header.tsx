import { useReservationContext } from "@/Context/ReservationContext";
import SomCurrencyIcon from "@/app/[locale]/icons/SomCurrencyIcon";
import Icon from "@/components/UI/icon/icon";
import { Link } from "@/i18n/routing";
import Image from "next/image";

type HeaderType = {
    setReservationModal: (val: boolean) => void;
    reservationModalVisible: boolean;
};
export default function Header({
    setReservationModal,
    reservationModalVisible,
}: HeaderType) {
    const { totalCleaningAreaPrice } = useReservationContext();

    return (
        <div className="justify-between py-3 px-4 tablet:flex hidden mobile:flex ">
            <Link className="flex-1" href={`/`}>
                <Image height={40} width={90} src="/logo_main.svg" alt="logo" className="w-[90px] h-[40px]" />
            </Link>
            <button
                onClick={() => setReservationModal(!reservationModalVisible)}
                className="hidden items-center tablet:flex mobile:flex text-[#000000] text-xl font-semibold gap-[6px]"
            >
                <p>
                    {totalCleaningAreaPrice > 0 ? totalCleaningAreaPrice : "0"}
                </p>
                <SomCurrencyIcon />
                <Icon
                    icon={
                        !reservationModalVisible
                            ? "/chevron_right_icon.svg"
                            : "/chevron_bottom_icon.svg"
                    }
                    width={13}
                    height={19}
                />
            </button>
        </div>
    );
}
