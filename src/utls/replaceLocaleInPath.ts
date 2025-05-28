export function replaceLocaleInPath(path: string, newLocale: string) {
  const parts = path.split("/");
  if (parts[1].length === 2) {
    parts[1] = newLocale;
  } else {
    parts.unshift(newLocale);
  }
  return parts.join("/") || "/";
}