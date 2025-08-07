const dayOfWeekNamesByLocale: Record<string, string[]> = {
  ru: ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"],
  ky: ["Жк", "Дш", "Шш", "Шр", "Бш", "Жм", "Иш"],
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
};

export function formatDateTimeLoc(dateInput: string, locale: string = "ru"): string {
  if (!dateInput) return "-";

  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return "-";

  const day = date.getDate().toString().padStart(2, "0");
  const month = date.toLocaleString(locale, { month: "short" });
  const hours = date.getHours().toString().padStart(2, "0");
  const minutes = date.getMinutes().toString().padStart(2, "0");
  
  const dayOfWeekIndex = date.getDay();
  const dayOfWeekName = dayOfWeekNamesByLocale[locale]?.[dayOfWeekIndex] ?? dayOfWeekNamesByLocale["ru"][dayOfWeekIndex];

  return `${dayOfWeekName} ${day} ${month} ${hours}:${minutes}`;
}
