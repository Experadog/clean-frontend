import { Locale } from "@/i18n/routing";
import { useTranslations } from "next-intl";

export type PeriodKey =
    | "one_time_cleaning"
    | "weekly_cleaning"
    | "every_two_weeks"
    | "every_three_weeks"
    | "every_four_weeks"
    | "every_six_weeks"
    | "every_eight_weeks";

export type Translations = {
    [key in Locale]: {
        [key in PeriodKey]: string;
    };
};

export function formatToCustomString(
    isoDate: string,
    locale: "ru" | "ky" | "en" = "ru"
) {
    const dayOfWeekNamesByLocale: Record<string, string[]> = {
        ru: ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"],
        ky: ["Жк", "Дш", "Шш", "Шр", "Бш", "Жм", "Иш"],
        en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    };

    const monthNamesByLocale: Record<string, string[]> = {
        ru: [
            "января",
            "февраля",
            "марта",
            "апреля",
            "мая",
            "июня",
            "июля",
            "августа",
            "сентября",
            "октября",
            "ноября",
            "декабря",
        ],
        ky: [
            "январь",
            "февраль",
            "март",
            "апрель",
            "май",
            "июнь",
            "июль",
            "август",
            "сентябрь",
            "октябрь",
            "ноябрь",
            "декабрь",
        ],
        en: [
            "January",
            "February",
            "March",
            "April",
            "May",
            "June",
            "July",
            "August",
            "September",
            "October",
            "November",
            "December",
        ],
    };

    const date = new Date(isoDate);

    const dayOfWeek =
        dayOfWeekNamesByLocale[locale]?.[date.getDay()] ??
        dayOfWeekNamesByLocale["ru"][date.getDay()];
    const day = String(date.getDate()).padStart(2, "0");
    const month =
        monthNamesByLocale[locale]?.[date.getMonth()] ??
        monthNamesByLocale["ru"][date.getMonth()];
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");

    return `${dayOfWeek}, ${day} ${month}, ${hours}:${minutes}`;
}

export function formatPeriod(period: PeriodKey, locale: Locale): string {
    const translations: Translations = {
        ru: {
            one_time_cleaning: "Одноразовая уборка",
            weekly_cleaning: "Еженедельная уборка",
            every_two_weeks: "Каждые 2 недели",
            every_three_weeks: "Каждые 3 недели",
            every_four_weeks: "Каждые 4 недели",
            every_six_weeks: "Каждые 6 недели",
            every_eight_weeks: "Каждые 8 недели",
        },
        en: {
            one_time_cleaning: "One-time cleaning",
            weekly_cleaning: "Weekly cleaning",
            every_two_weeks: "Every 2 weeks",
            every_three_weeks: "Every 3 weeks",
            every_four_weeks: "Every 4 weeks",
            every_six_weeks: "Every 6 weeks",
            every_eight_weeks: "Every 8 weeks",
        },
        ky: {
            one_time_cleaning: "Бир жолку тазалоо",
            weekly_cleaning: "Жумалык тазалоо",
            every_two_weeks: "Ар 2 жумада",
            every_three_weeks: "Ар 3 жумада",
            every_four_weeks: "Ар 4 жумада",
            every_six_weeks: "Ар 6 жумада",
            every_eight_weeks: "Ар 8 жумада",
        },
    };

    const localeTranslations = translations[locale] || translations["ky"];

    return localeTranslations[period] || period;
}

export function convertToISO(date: string, time: string) {
    const [year, month, day] = date.split("-").map(Number);
    const [hours, minutes] = time.split(":").map(Number);

    // Формируем строку в ISO формате
    const isoString = `${year.toString().padStart(4, "0")}-${month
        .toString()
        .padStart(2, "0")}-${day.toString().padStart(2, "0")}T${hours
            .toString()
            .padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:00Z`;

    return isoString;
}

export const formatPhoneNumber = (phone: string) => {
    if (!phone) return "";

    const cleaned = phone.replace(/\D/g, "");

    const withoutCountryCode = cleaned.startsWith("996")
        ? cleaned.slice(3)
        : cleaned;

    const number = withoutCountryCode.slice(0, 9);

    // Форматируем в стиле +996 XXX XXX XXX
    const match = number.match(/^(\d{3})(\d{3})(\d{0,3})$/);

    if (match) {
        const parts = [match[1], match[2]];
        if (match[3]) parts.push(match[3]);
        return `+996 ${parts.join(" ")}`;
    }

    return `+996 ${number}`;
};

export const formatPhoneNumberLive = (input: string): string => {
    const digits = input.replace(/\D/g, "").replace(/^996/, "").slice(0, 9);

    const part1 = digits.slice(0, 3);
    const part2 = digits.slice(3, 5);
    const part3 = digits.slice(5, 7);
    const part4 = digits.slice(7, 9);

    let formatted = "";
    if (part1) formatted += `${part1}`;
    if (part2) formatted += ` ${part2}`;
    if (part3) formatted += ` ${part3}`;
    if (part4) formatted += ` ${part4}`;

    return formatted;
};

export const normalizePhoneNumber = (phone: string) => {
    const digits = phone.replace(/\D/g, "");
    return `+996${digits.startsWith("996") ? digits.slice(3) : digits}`.slice(
        0,
        13
    );
};

export const RenderUnit = (unit: string) => {
    const t = useTranslations();

    switch (unit) {
        case "m2":
            return t("m2");
        case "landing_place":
            return t("landing_place");
        case "piece":
            return t("piece");
        case "kit":
            return t("kit");
        case "place":
            return t("place");
        case "unit":
            return t("unit");
        default:
            return unit ?? "";
    }
};

export function formatDateLocalized(dateString: string, locale: "ru" | "en" | "ky"): string {
    const date = new Date(dateString);

    const monthsByLocale: Record<string, string[]> = {
        ru: ["янв", "фев", "мар", "апр", "май", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"],
        ky: ["янв", "фев", "мар", "апр", "май", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"],
        en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    };

    const months = monthsByLocale[locale] || monthsByLocale["ky"];

    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();

    return `${day} ${month} ${year}`;
}

export function formatTime(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleTimeString("ru-RU", {
        hour: "2-digit",
        minute: "2-digit",
    });
}