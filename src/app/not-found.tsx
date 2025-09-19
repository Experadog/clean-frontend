// app/not-found.tsx
import { getLocale } from "next-intl/server";
import Image from "next/image";
import Link from "next/link";

export default async function NotFound() {
  // const t = await getTranslations();           // при желании вынесите строки в messages.*
  const locale = await getLocale();            // текущая локаль из next-intl
  const homeHref = `/${locale}`;

  return (
    <div className="min-h-[70vh] bg-[#F6FAFF]">
      <div className="container mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <h1 className="text-[140px] leading-none font-bold text-[#0A58E4] md:text-[180px]">404</h1>

          <div className="flex flex-col items-start">
            <p className="text-[#2C2738] text-lg md:text-xl mb-6">
              Страница, которую вы ищете, была перемещена, удалена,
              переименована или, возможно, никогда не существовала!
            </p>

            <Link
              href={homeHref}
              className="inline-flex items-center justify-center h-12 px-6 rounded-full bg-[#0A58E4] text-white hover:opacity-90 transition"
            >
              Вернуться на главную
            </Link>
          </div>
        </div>

        {/* быстрые ссылки на популярные услуги */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link
            href={`/${locale}/all-cleaning-services/ezhednevnaya-uborka-v-gorode-bishkek`}
            className="flex items-center gap-3 bg-white rounded-2xl shadow-sm border border-[#EAEAEA] px-5 py-4 hover:shadow-md transition"
          >
            <div className="w-10 h-10 rounded-xl bg-[#E7F1FF] flex items-center justify-center">
              <Image src="/home_clean_icon.svg" width={20} height={20} alt="" />
            </div>
            <span className="text-[#2C2738]">Ежедневная уборка</span>
            <span className="ml-auto">→</span>
          </Link>

          <Link
            href={`/${locale}/all-cleaning-services/himchistka-kovrov-v-gorode-bishkek`}
            className="flex items-center gap-3 bg-white rounded-2xl shadow-sm border border-[#EAEAEA] px-5 py-4 hover:shadow-md transition"
          >
            <div className="w-10 h-10 rounded-xl bg-[#E7F1FF] flex items-center justify-center">
              <Image src="/carpet_icon.svg" width={20} height={20} alt="" />
            </div>
            <span className="text-[#2C2738]">Химчистка ковров</span>
            <span className="ml-auto">→</span>
          </Link>

          <Link
            href={`/${locale}/all-cleaning-services/himchistka-mebeli-v-gorode-bishkek`}
            className="flex items-center gap-3 bg-white rounded-2xl shadow-sm border border-[#EAEAEA] px-5 py-4 hover:shadow-md transition"
          >
            <div className="w-10 h-10 rounded-xl bg-[#E7F1FF] flex items-center justify-center">
              <Image src="/sofa_icon.svg" width={20} height={20} alt="" />
            </div>
            <span className="text-[#2C2738]">Химчистка мебели</span>
            <span className="ml-auto">→</span>
          </Link>
        </div>
      </div>
    </div>
  );
}