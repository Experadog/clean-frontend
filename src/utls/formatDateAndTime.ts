export function formatDateAndTime(isoDate: string, locale: string) {
  const dayOfWeekNamesByLocale: Record<string, string[]> = {
    ru: ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"],
    ky: ["Жк", "Дш", "Шш", "Шр", "Бш", "Жм", "Иш"],
    en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  };

  const dayOfWeekNames = dayOfWeekNamesByLocale[locale] || dayOfWeekNamesByLocale["ky"];
  const date = new Date(isoDate);

  const formattedDate = `${String(date.getDate()).padStart(2, "0")}.${String(
    date.getMonth() + 1
  ).padStart(2, "0")}.${date.getFullYear()}`;

  const dayOfWeek = dayOfWeekNames[date.getDay()];

  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  const timeBlock = `${dayOfWeek}, ${hours}:${minutes} - ${String(
    Number(hours) + 2
  ).padStart(2, "0")}:${minutes}`;

  return { formattedDate, timeBlock };
}