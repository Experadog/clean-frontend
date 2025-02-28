import React, { useEffect, useRef, useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { ru } from "date-fns/locale";
import CalendarIcon from "@/app/[locale]/icons/CalendarIcon";
import { RegularityEnums } from "@/app/types";
import { format } from "date-fns";
import { useTranslations } from "next-intl";

interface DateDetailsProps {
    dateCleaning: string | undefined;
    setDateCleaning: (value: string) => void;
    time: string | undefined;
    setTime: (value: string) => void;
    regularity: string;
    setRegularity: (value: string) => void;
    setDateTime: (value: string) => void;
}

const TIMES = [
    "09:00",
    "09:15",
    "09:30",
    "09:45",
    "10:00",
    "10:15",
    "10:30",
    "10:45",
    "11:00",
    "11:15",
    "11:30",
    "11:45",
    "12:00",
    "12:15",
    "12:30",
    "12:45",
    "13:00",
    "13:15",
    "13:30",
    "13:45",
    "14:00",
    "14:15",
    "14:30",
    "14:45",
    "15:00",
    "15:15",
    "15:30",
    "15:45",
    "16:00",
    "16:15",
    "16:30",
    "16:45",
    "17:00",
    "17:15",
    "17:30",
    "17:45",
    "18:00",
];

const DateDetails: React.FC<DateDetailsProps> = ({
    dateCleaning,
    setDateCleaning,
    time,
    setTime,
    regularity,
    setRegularity,
    setDateTime,
}) => {
    const t = useTranslations();
    const [open, setOpen] = useState(false);
    const calendarRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (dateCleaning && time) {
            const dateData = `${dateCleaning}T${time}:00`; // Простой ISO-формат
            setDateTime(dateData);
        }
    }, [dateCleaning, time, setDateTime]);

    useEffect(() => {
        if (dateCleaning) {
            const [datePart, timePart] = dateCleaning.split("T");
            setDateCleaning(datePart); // Устанавливаем дату
            setTime(timePart?.substring(0, 5)); // Берем только часы и минуты
        }
    }, [dateCleaning, setDateCleaning, setTime]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                calendarRef.current &&
                !calendarRef.current.contains(event.target as Node)
            ) {
                setOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleDateChange = (date: Date | null) => {
        if (date) {
            const formattedDate = format(date, "yyyy-MM-dd");
            setDateCleaning(formattedDate);
        }
    };

    return (
        <div className="flex flex-row tablet:flex-col gap-6 flex-1">
            <div className="flex flex-col flex-1 w-[70%] tablet:w-full">
                <label className="block mb-2 text-sm font-normal text-[#1B1C1F]">
                    {t("dateAndTimeOfCleaning")}
                </label>
                <div className="flex gap-6">
                    <div className="relative w-1/2" ref={calendarRef}>
                        <div className="flex items-center bg-white border rounded-[10px] px-[18px] h-[50px] w-full">
                            <DatePicker
                                selected={
                                    dateCleaning ? new Date(dateCleaning) : null
                                }
                                onChange={(date) => {
                                    handleDateChange(date);
                                    setOpen(false);
                                }}
                                dateFormat="dd MMM yyyy"
                                placeholderText={t("date")}
                                className="flex-1 bg-transparent focus:outline-none text-[#000000] h-full"
                                open={open}
                                onFocus={() => setOpen(true)} // Открытие при фокусе на инпут
                                locale={ru}
                            />
                            <div
                                className="absolute right-[18px] cursor-pointer"
                                onClick={() => setOpen((prev) => !prev)}
                            >
                                <CalendarIcon />
                            </div>
                        </div>
                    </div>

                    <div className="w-1/2">
                        <select
                            value={time}
                            onChange={(e) => setTime(e.target.value)}
                            className="bg-white border h-[50px] border-[#E0E5ED] rounded-[10px] px-[18px] w-full"
                        >
                            <option value="">{t("time")}</option>
                            {TIMES.map((timeItem) => (
                                <option key={timeItem} value={timeItem}>
                                    {timeItem}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>
            <div className="flex flex-col flex-1 w-full">
                <label className="block mb-2 text-sm font-normal text-[#1B1C1F]">
                    {t("regularity")}
                </label>
                <div className="flex gap-6 flex-1">
                    <select
                        value={regularity}
                        onChange={(e) => setRegularity(e.target.value)}
                        className="bg-white border h-[50px] flex-1 border-[#E0E5ED] rounded-[10px] px-[18px] py-[14px"
                    >
                        <option value="one_time_cleaning">
                            {RegularityEnums.one_time_cleaning}
                        </option>
                    </select>
                </div>
            </div>
        </div>
    );
};

export default DateDetails;
