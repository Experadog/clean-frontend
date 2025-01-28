interface SocialNetwork {
    link: string;
    icon: string;
    w: number;
    h: number;
}

export interface SocialData {
    social_network: string;
    link: string;
}

export const SOCIAL_NETWORK_ALL: SocialNetwork[] = [
    { link: "link", icon: "facebook", w: 9, h: 18.49 },
    { link: "link", icon: "instagram", w: 17.25, h: 17.77 },
    { link: "link", icon: "youtube", w: 17.63, h: 13.13 },
    { link: "link", icon: "telegram", w: 18.11, h: 17.76 },
    { link: "link", icon: "whatsapp", w: 18.11, h: 17.76 },
];

export const links = [
    "Услуги",
    "Галлерея",
    "Оборудование",
    "Сотрудники",
    "Отзывы",
    "Часы работы",
    "Вопрос ответ",
];

export interface NavigationItem {
    id: number;
    name_ru: string;
    name_en: string;
    name_ky: string;
    link: string;
}

export const NAVIGATION_COMPANY = [
    {
        id: 1,
        name_ru: "Услуги",
        name_en: "Services",
        name_ky: "Кызматтар",
        link: "service",
    },
    {
        id: 2,
        name_ru: "Галерея",
        name_en: "Gallery",
        name_ky: "Галерея",
        link: "gallery",
    },
    {
        id: 3,
        name_ru: "Оборудование",
        name_en: "Equipment",
        name_ky: "Жабдуулар",
        link: "tools",
    },
    {
        id: 4,
        name_ru: "Сотрудники",
        name_en: "Employees",
        name_ky: "Кызматкерлер",
        link: "employes",
    },
    {
        id: 5,
        name_ru: "Отзывы",
        name_en: "Reviews",
        name_ky: "Сын-пикирлер",
        link: "feeedbacks",
    },
    {
        id: 6,
        name_ru: "Часы работы",
        name_en: "Opening hours",
        name_ky: "Иштөө сааттары",
        link: "work-times",
    },
    {
        id: 7,
        name_ru: "Вопрос ответ",
        name_en: "Question answer",
        name_ky: "Суроо жооп",
        link: "questions",
    },
];
