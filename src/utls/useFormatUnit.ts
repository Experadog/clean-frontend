import { useTranslations } from "next-intl";

export function useFormatUnit() {
  const t = useTranslations();

  return (unit: string | undefined): string => {
    switch (unit) {
      case "m2":
        return t("m2");
      case "kit":
        return t("kit");
      case "unit":
        return t("unit");
      case "landing_place":
        return t("landing_place");
      case "piece":
        return t("piece");
      case "place":
        return t("place");
      case "hour":
        return t("hour");
      case "half_hour":
        return t("half_hour");
      default:
        return unit ?? "";
    }
  };
}