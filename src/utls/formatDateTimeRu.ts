export function formatDateTimeRu(dateInput: string): string {
    if (!dateInput) return "-";

    const date = new Date(dateInput);

    const formatter = new Intl.DateTimeFormat("ru-RU", {
        weekday: "short",
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
    });

    return formatter.format(date).replace(".", "");
}