"use client";
import { useLocale } from "next-intl";

type DescriptionKey =
  | "my_appeals"
  | "my_orders"
  | "my_addresses"
  | "favorites"
  | "reviews";

const descriptionTranslations: Record<string, Record<DescriptionKey, string>> = {
  ru: {
    my_appeals: "Мои обращения — история всех ваших запросов на уборку",
    my_orders: "Мои заказы — все активные и завершенные заказы в одном месте",
    my_addresses: "Мои адреса — сохраняйте адреса для ускоренного бронирования",
    favorites: "Избранное — любимые клининговые компании под рукой",
    reviews: "Отзывы — оставляйте оценку и получайте бонусы",
  },
  ky: {
    my_appeals: "Менин кайрылууларым — тазалоо боюнча бардык суранычтарыңыздын тарыхы",
    my_orders: "Менин заказдарым — бардык активдүү жана аяктаган заказдар бир жерде",
    my_addresses: "Менин даректерим — тез брондоо үчүн даректерди сактаңыз",
    favorites: "Тандалмалар — сүйүктүү тазалоо компаниялары колуңузда",
    reviews: "Пикирлер — баа коюп, бонус алыңыз",
  },
  en: {
    my_appeals: "My Requests — history of all your cleaning service inquiries",
    my_orders: "My Orders — all active and completed orders in one place",
    my_addresses: "My Addresses — save addresses for faster booking",
    favorites: "Favorites — preferred cleaning companies at your fingertips",
    reviews: "Reviews — rate services and earn bonuses",
  },
};

interface DescriptionForPagesProps {
  descriptionKey: DescriptionKey;
  className?: string;
}

export default function DescriptionForPages({ descriptionKey, className="" }: DescriptionForPagesProps) {
  const locale = useLocale();
  const fullText =
    descriptionTranslations[locale]?.[descriptionKey] ??
    descriptionTranslations["ky"][descriptionKey];

  const [boldPart, normalPart] = fullText.split(" — ");

  return (
    <p className={`${className}`}>
      <span className="text-base font-semibold tablet:text-xs text-[#000000]">{boldPart}</span>
      {normalPart ? (
        <span className="ml-1 text-base font-normal tablet:text-xs text-[#000000]">{`— ${normalPart}`}</span>
      ) : null}
    </p>
  );
}
