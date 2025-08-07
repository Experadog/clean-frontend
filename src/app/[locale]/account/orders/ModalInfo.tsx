import { useTranslations } from "next-intl";
import Image from "next/image";
import React, { useState } from "react";
import { AditionalDetails } from "./components/AditionalDetails";
import { ClientInfo } from "./components/ClientInfo";
import { Executors } from "./components/Executors";
import { Information } from "./components/Information";
import { ModalTabs } from "./components/ModalTabs";
import { OrderInfo } from "./components/OrderInfo";
// import { Review } from "./components/Review";
import { useQuery } from "@tanstack/react-query";
import SomCurrencyIcon from "../../icons/SomCurrencyIcon";
import { getAppealsById } from "../api/api";
import { useOrderTypes, useTypesOfAppeals } from "../api/hook";
import { AppealSidePanel } from "../appeal/components/AppealSidePanel";
import DetailAppealReservation from "../appeal/components/DetailAppealReservation";
import { AppealType } from "../appeal/types";
import { User } from "./Orders";

interface ModalInfoProps {
  isVisible: boolean;
  setIsVisible: React.Dispatch<React.SetStateAction<boolean>>;
  reservationId: number | null;
  user: User;
}

export default function ModalInfo({
  isVisible,
  setIsVisible,
  reservationId,
  user,
}: ModalInfoProps) {
  const t = useTranslations();
  const [activeTab, setActiveTab] = useState(0);
  const [isDetailReservationOpen, setIsDetailReservationOpen] = useState(false);

  const { data: orderTypesResponse } = useOrderTypes();
  const orderTypesData = orderTypesResponse?.results;
  const { data: typesOfAppealsResponse } = useTypesOfAppeals();
  const typesOfAppealsData = typesOfAppealsResponse?.results;

  const { data, isLoading, error } = useQuery<AppealType>({
    queryKey: ["appeal-detail", reservationId],
    queryFn: () =>
      reservationId
        ? getAppealsById(reservationId).then((res) => res.data)
        : Promise.reject("No reservation ID"),
    enabled: !!reservationId && isVisible,
  });

  const tabs = [
    t("generalInfo"),
    t("client"),
    t("orderInfo"),
    t("additionalDetails"),
    t("executors"),
    // t("review"),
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
      text: t("transferredBrigade"),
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
    {
      id: 4,
      text: t("successfullyCompleted"),
      image: "blueArrowBg.svg",
      color: "#0162DD",
    },
  ];

  const activeStatusIndex = (() => {
    switch (data?.status) {
      case "new_appeal":
        return 0;
      case "in_processing":
        return 1;
      case "transferred_to_order":
        return 2;
      case "closed_unsuccessfully":
        return 3;
      // case "in_processing ":
      //   return 0;
      // case "transferred_brigade":
      //   return 1;
      // case "execution":
      //   return 2;
      // case "completed":
      //   return 3;
      // case "successfully_completed":
      //   return 4;
      default:
        return -1;
    }
  })();

  const renderTabContent = () => {
    if (!data) return null;

    switch (activeTab) {
      case 0:
        return <Information data={data} orderTypesData={orderTypesData} typesOfAppealsData={typesOfAppealsData} />;
      case 1:
        return <ClientInfo data={data} user={user} />;
      case 2:
        return <OrderInfo data={data} user={user} />;
      case 3:
        return <AditionalDetails data={data} user={user} />;
      case 4:
        return <Executors data={data} />;
      // case 6:
      //   return <Review />;
      default:
        return null;
    }
  };

  if (!isVisible || !reservationId) return null;

  return (
    <div
      className="w-full max-w-[1000px] h-[825px] tablet:h-auto overflow-hidden absolute top-[78px] tablet:top-0 right-0 bg-white z-20 border border-[#E6E9F2]"
    >
      <div>
        <div className="border-b pb-4 pl-6 pt-8 tablet:pt-4 tablet:pl-4 flex items-center justify-between pr-10">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setActiveTab(0);
                setIsVisible(false);
              }}
            >
              <Image src={"/cancel_gray.svg"} width={32} height={32} alt="close" />
            </button>
            <div className="tablet:border-l tablet:pl-2">
              <p className="text-2xl font-medium tablet:text-xs">
                {t("appeal")} №{data?.id ?? ""}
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
            <span className="tablet:hidden block">{t("forPayment")}:</span>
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
          {statusTabs.map((item) => {
            const isActive = item.id <= activeStatusIndex;

            const backgroundImage = isActive
              ? `url('/${item.image}')`
              : `url('/defaultArrowBg.svg')`;

            const textColor = isActive ? item.color : "#3C4257";

            return (
              <div
                key={item.id}
                style={{ backgroundImage }}
                className="min-w-[210px] h-[42px] flex items-center justify-center bg-center bg-no-repeat bg-contain"
              >
                <span style={{ color: textColor }}>{item.text}</span>
              </div>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="p-6 text-center text-red-500">
          {t("Error loading appeal details")}
        </div>
      )}

      {isLoading ? (
        <div className="p-6 text-center">{t("Loading")}...</div>
      ) : (
        <>
          <AppealSidePanel />
          <DetailAppealReservation
            data={data}
            isDetailReservationOpen={isDetailReservationOpen}
            setIsDetailReservationOpen={setIsDetailReservationOpen}
          />
          {renderTabContent()}
        </>
      )}
    </div>
  );
}
