export function formatToCustomString(isoDate: string) {
    const monthNames = [
      'янв', 'февр', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'
    ];
  
    const dayOfWeekNames = [
      'Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'
    ];
  
    // Преобразуем ISO строку в объект Date
    const date = new Date(isoDate);
  
    // Получаем день недели (0-6) для сокращённого дня недели
    const dayOfWeek = dayOfWeekNames[date.getDay()];
  
    // Получаем день (число) месяца
    const day = String(date.getDate()).padStart(2, '0');
  
    // Получаем месяц (с 0 по 11)
    const month = monthNames[date.getMonth()];
  
    // Получаем часы и минуты
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
  
    // Формируем строку в нужном формате
    return `${dayOfWeek}, ${day} ${month}, ${hours}:${minutes}`;
  }

  export function formatPeriod(period: string) {
     enum RegularityEnums {
        one_time_cleaning = "Одноразовая уборка",
        weekly_cleaning = " Еженедельная уборка",
        every_two_weeks = "Каждые 2 недели",
        every_three_weeks = "Каждые 3 недели",
        every_four_weeks = "Каждые 4 недели",
        every_six_weeks =  "Каждые 6 недели",
        every_eight_weeks = "Каждые 8 недели"
      }
      /* @ts-expect-error: Unreachable code error */
    return RegularityEnums[period]  || period ; // Если периода нет в словаре, возвращаем его как есть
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