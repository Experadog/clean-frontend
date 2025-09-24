export function formatDateLong(isoDate: string, locale: "ru" | "ky" | "en" = "ru"): string {
  const date = new Date(isoDate);
  if (isNaN(date.getTime())) return "";

  const monthsByLocale: Record<"ru" | "ky" | "en", string[]> = {
    ru: ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"],
    ky: ["январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"],
    en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  };

  const month = monthsByLocale[locale][date.getMonth()];
  const day = date.getDate();
  const year = date.getFullYear();

  return `${day} ${month}, ${year}`;
}