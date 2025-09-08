"use client";
import { PaymentEnum } from "@/app/types";
import Cookies from "js-cookie";
import { useParams } from "next/navigation";
import React, { createContext, useContext, useEffect, useState } from "react";

type ServiceDetails = {
  company: number;
  icon: string;
  id: number;
  price: number;
  cleaning_area: number;
  service: {
    id: number;
    name_ru: string;
    name_ky: string;
    name_en: string;
    icon: string;
  };
  typeof_rooms: {
    id: number;
    name: string;
  }[];
  unit: string;
};

type ServiceItem = {
  id: number | null;
  categoryId: number | null;
  serviceId: number | null;
  area: number;
  services: ServiceDetails[];
  isDeleting?: boolean;
};

type FilterCity = {
  id: number;
  name: string;
  slug?: string;
};

type ReservationType = {
  resolvedLocale: string;
  languageMap: { [key: string]: string | null };
  language: string | null;
  setLanguage: React.Dispatch<React.SetStateAction<string>>;

  type_of_room: number | null;
  setTypeRoom: (value: number | null) => void;

  regularity: string | null;
  setRegularity: (val: string) => void;

  date_time_of_cleaning: string | null;
  setDate_time_of_cleaning: (val: string | null) => void;

  servicesData: ServiceItem[];
  setServicesData: React.Dispatch<React.SetStateAction<ServiceItem[]>>;

  totalCleaningAreaPrice: number;
  setTotalCleaningAreaPrice: (val: number) => void;

  selectedContact: number | null;

  acceptance: boolean;
  setAcceptance: (val: boolean) => void;

  agreement: boolean;
  setAgreement: (val: boolean) => void;

  additionally: number[];
  setAdditionally: (val: number[]) => void;

  address: number | null;
  setAddres: (val: number | null) => void;

  setSelectedContact: (val: number | null) => void;

  payment: PaymentEnum | null;
  setPayment: (val: PaymentEnum | null) => void;

  additionalInformation: string;
  setAdditionalInformation: (val: string) => void;

  reservationModalVisible: boolean;
  setReservationModal: (val: boolean) => void;

  isDeletingService: boolean;
  setIsDeletingService: (val: boolean) => void;

  isMobile: boolean;
  setIsMobile: (val: boolean) => void;

  isSidebarOpen: boolean;
  setIsSidebarOpen: (val: boolean) => void;

  city: FilterCity | null;
  setCity: (value: FilterCity | null) => void;

  isOrderPending: boolean;
  setIsOrderPending: (val: boolean) => void;
};

const defaultValue: ReservationType = {
  resolvedLocale: "",
  languageMap: { key: null },
  language: null,
  setLanguage: () => { },
  type_of_room: null,
  setTypeRoom: () => { },
  regularity: null,
  setRegularity: () => { },
  date_time_of_cleaning: null,
  setDate_time_of_cleaning: () => { },
  servicesData: [],
  setServicesData: () => { },
  totalCleaningAreaPrice: 0,
  setTotalCleaningAreaPrice: () => { },
  selectedContact: null,
  setAcceptance: () => { },
  setAgreement: () => { },
  agreement: false,
  additionally: [],
  address: null,
  payment: null,
  acceptance: false,
  setPayment: () => { },
  setSelectedContact: () => { },
  setAddres: () => { },
  setAdditionally: () => { },
  additionalInformation: "",
  setAdditionalInformation: () => { },
  reservationModalVisible: false,
  setReservationModal: () => { },
  isDeletingService: false,
  setIsDeletingService: () => { },
  isMobile: false,
  setIsMobile: () => { },
  isSidebarOpen: true,
  setIsSidebarOpen: () => { },
  city: null,
  setCity: () => { },
  isOrderPending: false,
  setIsOrderPending: () => { },
};

const ReservationContext = createContext<ReservationType>(defaultValue);

export const useReservationContext = () => useContext(ReservationContext);

const getCookieDomain = () => {
  const host = window?.location?.hostname;
  if (!host) return undefined;

  const isLocal = host === "localhost" || host.endsWith(".localhost");
  if (isLocal) return undefined;

  return ".clean.kg";
};

export default function ReservationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const languageMap: { [key: string]: string } = {
    ky: "Кыр",
    ru: "Рус",
    en: "Eng",
  };
  const params = useParams();
  const locale: string | string[] = params.locale || "ky";
  const resolvedLocale = Array.isArray(locale) ? locale[0] : locale;
  const [language, setLanguage] = useState(languageMap[resolvedLocale]);
  const [type_of_room, setTypeRoom] = useState<number | null>(null);
  const [regularity, setRegularity] = useState<string | null>(
    "one_time_cleaning"
  );
  const [date_time_of_cleaning, setDate_time_of_cleaning] = useState<
    string | null
  >(null);
  const [servicesData, setServicesData] = useState<ServiceItem[]>([]);
  const [selectedContact, setSelectedContact] = useState<number | null>(null);
  const [payment, setPayment] = useState<PaymentEnum | null>(null);
  const [acceptance, setAcceptance] = useState<boolean>(false);
  const [agreement, setAgreement] = useState<boolean>(false);
  const [address, setAddres] = useState<number | null>(null);
  const [additionally, setAdditionally] = useState<number[]>([]);
  const [additionalInformation, setAdditionalInformation] = useState("");
  const [reservationModalVisible, setReservationModal] =
    useState<boolean>(false);
  const [totalCleaningAreaPrice, setTotalCleaningAreaPrice] =
    useState<number>(0);
  const [isDeletingService, setIsDeletingService] = useState(false);

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [isOrderPending, setIsOrderPending] = useState(false);
  const [city, setCityState] = useState<FilterCity | null>(null);

  const setCity = (value: FilterCity | null) => {
    setCityState(value);
    const domain = getCookieDomain();

    if (value) {
      Cookies.set("selected_city", JSON.stringify(value), {
        path: "/",
        domain,
        sameSite: "lax",
        expires: 365,
      });
    } else {
      Cookies.remove("selected_city", { path: "/", domain });
    }
  };

  useEffect(() => {
    const cityCookie = Cookies.get("selected_city");

    if (cityCookie) {
      try {
        const parsed = JSON.parse(cityCookie);
        if (parsed?.id && parsed?.name) {
          setCityState(parsed);
          return;
        }
      } catch (e) {
        console.error("Invalid city cookie:", e);
      }
    }

    const defaultCity = { id: 2, name: "Бишкек" };
    setCity(defaultCity);
  }, []);

  return (
    <ReservationContext.Provider
      value={{
        resolvedLocale,
        languageMap,
        language,
        setLanguage,
        type_of_room,
        setDate_time_of_cleaning,
        setTypeRoom,
        regularity,
        date_time_of_cleaning,
        setRegularity,
        servicesData,
        setServicesData,
        totalCleaningAreaPrice,
        setTotalCleaningAreaPrice,
        selectedContact,
        setSelectedContact,
        payment,
        setPayment,
        acceptance,
        agreement,
        setAcceptance,
        setAgreement,
        address,
        setAddres,
        additionally,
        setAdditionally,
        additionalInformation,
        setAdditionalInformation,
        reservationModalVisible,
        setReservationModal,
        isDeletingService,
        setIsDeletingService,
        isMobile,
        setIsMobile,
        isSidebarOpen,
        setIsSidebarOpen,
        city,
        setCity,
        isOrderPending,
        setIsOrderPending
      }}
    >
      {children}
    </ReservationContext.Provider>
  );
}
