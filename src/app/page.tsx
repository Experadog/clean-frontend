import AllServices from "@/components/AllServices/AllServices";
import CategoryServices from "@/components/CategoryServices/CategoryServices";
import HowItIsWork from "@/components/HowItsWork/HowItIsWork";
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
      <HowItIsWork />
      <AllServices />
    </>
  );
}
