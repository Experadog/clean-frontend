const SUPPORTED_LOCALES = ['ky', 'en', 'ru'];

export function replaceLocaleInPath(path: string, newLocale: string): string {
  const parts = path.split("/");

  // Если первый сегмент локали (например, /ru/...), заменяем его
  if (SUPPORTED_LOCALES.includes(parts[1])) {
    parts[1] = newLocale;
  } else {
    // Иначе добавляем локаль после "/"
    parts.splice(1, 0, newLocale);
  }

  return parts.join("/") || "/";
}
