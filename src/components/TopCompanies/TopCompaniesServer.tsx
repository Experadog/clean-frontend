import { CompanyItemType } from "@/app/[locale]/cleaning-companies/types";
import { cookies } from "next/headers";
import TopCompanies from "./TopCompanies";

export const revalidate = 300;

type MainResp = { results?: { companies: CompanyItemType[] }[] };

function parseCityCookie(value?: string) {
  if (!value) return { id: null as number | null, name: null as string | null };
  try {
    const v = JSON.parse(value) as { id?: unknown; name?: unknown };
    return {
      id: typeof v.id === "number" ? v.id : null,
      name: typeof v.name === "string" ? v.name : null,
    };
  } catch {
    return { id: null, name: null };
  }
}

async function getTopCompanies(): Promise<{ companies: CompanyItemType[] }[]> {
  const url = `${process.env.NEXT_PUBLIC_API_URL}/pages/main/`;
  const res = await fetch(url, {
    next: { revalidate },
    headers: { accept: "application/json" },
  });
  if (!res.ok) return [];
  const json = (await res.json()) as MainResp;
  return Array.isArray(json?.results) ? json.results : [];
}

export default async function TopCompaniesServer() {
  const bundles = await getTopCompanies();
  const allCompanies: CompanyItemType[] = bundles.flatMap((b) => b?.companies ?? []);

  const cityCookie = (await cookies()).get("selected_city")?.value;
  const { id: initialCityId, name: cookieCityName } = parseCityCookie(cityCookie);

  const sampleCity =
    (typeof initialCityId === "number" &&
      allCompanies.find((c) => c?.city?.id === initialCityId)?.city) ||
    null;

  const selectedCityNames = sampleCity
    ? {
      ru: sampleCity.name_ru || sampleCity.name || "",
      ky: sampleCity.name_ky || sampleCity.name || "",
      en: sampleCity.name_en || sampleCity.name || "",
    }
    : {
      ru: cookieCityName || "",
      ky: cookieCityName || "",
      en: cookieCityName || "",
    };

  const initialCityName =
    selectedCityNames.ru || selectedCityNames.en || selectedCityNames.ky || null;

  const initialCompanies =
    typeof initialCityId === "number"
      ? allCompanies.filter((c) => c?.city?.id === initialCityId)
      : allCompanies;

  return (
    <TopCompanies
      allCompanies={allCompanies}
      initialCompanies={initialCompanies}
      initialCityId={initialCityId}
      selectedCityNames={selectedCityNames}
      initialCityName={initialCityName}
    />
  );
}