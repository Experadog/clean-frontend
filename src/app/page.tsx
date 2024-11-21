import CategoryServices from "@/components/CategoryServices/CategoryServices";
import SearchCompanyForm from "@/components/SearchCompanyForm/SearchCompanyForm";
import TopCompanies from "@/components/TopCompanies/TopCompanies";

export default function Home() {
  return (
    <main className="bg-white h-screen mobile:mb-20">
      <div className="container">
        <SearchCompanyForm />
      </div>
      <CategoryServices />
      <TopCompanies />
    </main>
  );
}
