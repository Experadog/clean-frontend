"use client";
import { PaymentEnum } from "@/app/types";
import React, { createContext, useContext, useState } from "react";

type ReservationType = {
  type_of_room: number | null;
  setTypeRoom: (value: number) => void;

  regularity: string | null;
  setRegularity: (val: string) => void;

  date_time_of_cleaning: string | null;
  setDate_time_of_cleaning: (val: string) => void;

  serviceId: number | null;
  setService: (val: number) => void;

  area: number | null;
  setArea: (val: number) => void;

  selectedContact: number | null;

  acceptance: boolean;
  setAcceptance: (val: boolean) => void;

  agreement: boolean;
  setAgreement: (val: boolean) => void;

  additionally: number[];
  setAdditionally: (val: number[]) => void;

  address: number | null;
  setAddres: (val: number) => void;

  setSelectedContact: (val: number) => void;

  payment: PaymentEnum | null;
  setPayment: (val: PaymentEnum) => void;

  additionalInformation: string;
  setAdditionalInformation: (val: string) => void;

  reservationModalVisible: boolean;
  setReservationModal: (val: boolean) => void;
};

// type GreetFunction = (a: string) => void;

const defaultValue: ReservationType = {
  type_of_room: null,
  setTypeRoom: () => {},
  regularity: null,
  setRegularity: () => {},
  date_time_of_cleaning: null,
  setDate_time_of_cleaning: () => {},
  serviceId: null,
  setService: () => {},
  area: null,
  setArea: () => {},
  selectedContact: null,
  setAcceptance: () => {},
  setAgreement: () => {},
  agreement: false,
  additionally: [],
  address: null,
  payment: null,
  acceptance: false,
  setPayment: () => {},
  setSelectedContact: () => {},
  setAddres: () => {},
  setAdditionally: () => {},
  additionalInformation: "",
  setAdditionalInformation: () => {},
  reservationModalVisible: false,
  setReservationModal: () => {},
};

const ReservationContext = createContext<ReservationType>(defaultValue);

export const useReservationContext = () => useContext(ReservationContext);

export default function ReservationProvide({
  children,
}: {
  children: React.ReactNode;
}) {
  const [type_of_room, setTypeRoom] = useState<number | null>(null);
  const [regularity, setRegularity] = useState<string | null>(
    "one_time_cleaning"
  );
  const [date_time_of_cleaning, setDate_time_of_cleaning] = useState<
    string | null
  >(null);

  const [serviceId, setService] = useState<number | null>(null);
  const [area, setArea] = useState<number | null>(null);

  const [selectedContact, setSelectedContact] = useState<number | null>(null);

  const [payment, setPayment] = useState<PaymentEnum | null>(null);
  const [acceptance, setAcceptance] = useState<boolean>(false);
  const [agreement, setAgreement] = useState<boolean>(false);

  const [address, setAddres] = useState<number | null>(null);

  const [additionally, setAdditionally] = useState<number[]>([]);
  const [additionalInformation, setAdditionalInformation] = useState("");

  const [reservationModalVisible, setReservationModal] =
    useState<boolean>(false);

  return (
    <ReservationContext.Provider
      value={{
        type_of_room,
        setDate_time_of_cleaning,
        setTypeRoom,
        regularity,
        date_time_of_cleaning,
        setRegularity,
        serviceId,
        setService,
        area,
        setArea,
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
      }}
    >
      {children}
    </ReservationContext.Provider>
  );
}
