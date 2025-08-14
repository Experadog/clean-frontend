"use client";
import { FavoriteType } from "@/app/[locale]/[slug]/types";
import { CompanyItemType } from "@/app/[locale]/cleaning-companies/types";
import { api } from "@/app/axios";
import { useReservationContext } from "@/Context/ReservationContext";
import { useRouter } from "@/i18n/routing";
import { useQuery } from "@tanstack/react-query";
import Cookies from "js-cookie";
import { useTranslations } from "next-intl";
import Icon from "../UI/icon/icon";
import TopCompanyCard from "./TopCompanyCard";

type TopCompaniesProps = {
  topCompanies: { companies: CompanyItemType[] }[];
};

export default function TopCompanies({ topCompanies }: TopCompaniesProps) {
  const t = useTranslations();
  const router = useRouter();
  const { city } = useReservationContext();

  const token =
    // typeof window !== "undefined" ? localStorage.getItem("access") : null;
    typeof window !== "undefined" ? Cookies.get("access") : null;

  const isAuthenticated = Boolean(token);

  const { data: favoritesData = [] } = useQuery<FavoriteType[]>({
    queryKey: ["favorites"],
    queryFn: async () => {
      if (!token) return [];
      try {
        const response = await api.get("/favorites/", {
          headers: { Authorization: `Bearer ${token}` },
        });
        return response.data.results;
      } catch (err) {
        console.error("Error fetching favorites:", err);
        return [];
      }
    },
    enabled: isAuthenticated,
  });

  const handleNavigate = () => {
    router.push(`/cleaning-companies`);
  }

  return (
    <div className="container tablet:px-[1rem] mobile:[1rem]">
      <div className="item-center flex justify-center mt-[124px] mobile:mt-12">
        <h2 className="text-[32px] font-medium text-black-100 text-center mobile:text-2xl">
          {t("mainPageTitle1")}
        </h2>
      </div>
      <div className="mt-8 flex flex-wrap gap-4 mobile:hidden">
        {topCompanies.map((main: { companies: CompanyItemType[] }) =>
          main.companies
            .filter((company) => company?.city?.name === city?.name)
            .map((company: CompanyItemType) => {
              const isCompanyFavorite = favoritesData.some(
                (fav) => fav.company === company.id
              );
              return (
                <TopCompanyCard
                  key={company.id}
                  id={company.id}
                  name={company.name}
                  logo={company.logo}
                  background_photo={company.background_photo}
                  services={company.services}
                  slug={company.slug}
                  certified_company={company.certified_company}
                  is_favorite={isCompanyFavorite}
                  favoritesData={favoritesData}
                />
              );
            })
        )}
      </div>
      <div className="mt-14 flex-row justify-center flex-wrap gap-5 mobile:flex hidden">
        {topCompanies.map((main: { companies: CompanyItemType[] }) =>
          main.companies
            .filter((company) => company?.city?.name === city?.name)
            .map((company: CompanyItemType) => {
              const isCompanyFavorite = favoritesData.some(
                (fav) => fav.company === company.id
              );
              return (
                <TopCompanyCard
                  key={company.id}
                  id={company.id}
                  name={company.name}
                  logo={company.logo}
                  background_photo={company.background_photo}
                  services={company.services}
                  slug={company.slug}
                  certified_company={company.certified_company}
                  is_favorite={isCompanyFavorite}
                  favoritesData={favoritesData}
                />
              );
            })
        )}
      </div>
      <div className="flex items-center justify-center">
        <button onClick={handleNavigate} className="border hidden w-[65%] mt-5 mb-8 mobile:flex justify-center items-center gap-2 border-black-600 rounded-[200px] px-6 py-4 hover:bg-gray-75 transition duration-300 whitespace-nowrap tablet:h-12">
          <p className="text-lg tablet:text-base leading-6">{t("seeAll")}</p>
          <Icon icon={"/arrow_right.svg"} width={24} height={24} className="min-w-6 min-h-6" />
        </button>
      </div>
    </div>
  );
}
