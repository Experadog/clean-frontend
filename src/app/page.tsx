import CategoryServices from "@/components/CategoryServices/CategoryServices";
import SearchCompanyForm from "@/components/SearchCompanyForm/SearchCompanyForm";
import TopCompanies from "@/components/TopCompanies/TopCompanies";

export default function Home() {
  return (
    <>
      <div className="container">
        <SearchCompanyForm />
      </div>
      <CategoryServices />
      <TopCompanies />
    </>
  );
}
