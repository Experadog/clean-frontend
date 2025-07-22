import { useReservationContext } from "@/Context/ReservationContext";
import { useTranslations } from "next-intl";
import Image from "next/image";
import React, { useState } from "react";
import { User } from "./Appeal";
import { AditionalDetails } from "./components/AditionalDetails";
import { ClientInfo } from "./components/ClientInfo";
import { Executors } from "./components/Executors";
import { Information } from "./components/Information";
import { ModalTabs } from "./components/ModalTabs";
import { OrderInfo } from "./components/OrderInfo";
// import { Review } from "./components/Review";
import SomCurrencyIcon from "../../icons/SomCurrencyIcon";
import { AppealSidePanel } from "./components/AppealSidePanel";
import DetailAppealReservation from "./components/DetailAppealReservation";
import { ReservationItemType } from "./types";

interface ModalInfoProps {
  isVisible: boolean;
  setIsVisible: React.Dispatch<React.SetStateAction<boolean>>;
  data: ReservationItemType | null;
  user: User;
}

export default function ModalInfo({
  isVisible,
  setIsVisible,
  data,
  user,
}: ModalInfoProps) {
  const t = useTranslations();

  const [isDetailReservationOpen, setIsDetailReservationOpen] = useState(false);

  const tabs = [
    t("generalInfo"),
    t("client"),
    t("orderInfo"),
    t("additionalDetails"),
    t("executors"),
  ];

  const statusTabs = [
    {
      id: 0,
      text: t("inProgress"),
      image: "orangeArrowBg.svg",
      color: "#DB9000",
    },
    {
      id: 1,
      text: t("assignedToTeam"),
      image: "blackArrowBg.svg",
      color: "#000000",
    },
    {
      id: 2,
      text: t("inExecution"),
      image: "purpleArrowBg.svg",
      color: "#9649F4",
    },
    {
      id: 3,
      text: t("completed"),
      image: "greenArrowBg.svg",
      color: "#00974F",
    },
  ];


  const [activeTab, setActiveTab] = useState(0);
  const { isMobile } = useReservationContext();

  if (!data || !isVisible) return null;

  const renderTabContent = () => {
    switch (activeTab) {
      case 0:
        return <Information data={data} />;
      case 1:
        return <ClientInfo data={data} user={user} />;
      case 2:
        return <OrderInfo data={data} user={user} />;
      case 3:
        return <AditionalDetails data={data} user={user} />;
      case 4:
        return <Executors data={data} />;
      default:
        return null;
    }
  };

  console.log('data', data)

  return (
    <div
      className={`w-full max-w-[1000px] overflow-hidden absolute top-[78px] tablet:top-0 right-0 bg-white z-20 border border-[#E6E9F2] ${isMobile ? "" : "h-screen"
        }`}
    >
      <div>
        <div className="border-b pb-4 pl-6 pt-8 tablet:pt-4 tablet:pl-4 flex items-center justify-between pr-10 tablet:pr-6">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setActiveTab(0);
                setIsVisible(false);
              }}
            >
              <Image src={"/cancel_gray.svg"} width={32} height={32} alt="ss" />
            </button>
            <div className="tablet:border-l tablet:pl-2">
              <p className="text-2xl font-medium tablet:text-xs">
                {t("appeal")} №{data.id}
              </p>
              <p className="hidden tablet:block text-[#39434F] text-base font-semibold">
                {t("myAppeals")}
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsDetailReservationOpen(true)}
            className="text-base px-4 tablet:px-2 py-3 tablet:py-2 bg-[#C2DCFD] rounded-full font-semibold flex items-center gap-1"
          >
            <span className="tablet:hidden block">
              К оплате:{" "}
            </span>
            <span className="text-lg flex items-center gap-1">
              {data?.price ? Math.round(data.price) : 0}
              <SomCurrencyIcon />
            </span>
          </button>
        </div>
        <ModalTabs
          tabs={tabs}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />
        <div className="mt-6 border-b pb-4 flex items-center justify-around gap-[1px] text-base overflow-x-auto">
          {statusTabs.map((item) => (
            <div
              key={item.id}
              style={{ backgroundImage: `url('/${item.image}')` }}
              className="min-w-[210px] h-[42px] flex items-center justify-center"
            >
              <span style={{ color: `${item.color}` }}>{item.text}</span>
            </div>
          ))}
        </div>
      </div>
      <AppealSidePanel />
      <DetailAppealReservation
        data={data}
        isDetailReservationOpen={isDetailReservationOpen}
        setIsDetailReservationOpen={setIsDetailReservationOpen}
      />
      {renderTabContent()}
    </div>
  );
}
