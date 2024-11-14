import CategoryServices from "@/components/CategoryServices/CategoryServices";
import SearchCompanyForm from "@/components/SearchCompanyForm/SearchCompanyForm";

export default function Home() {
  return (
    <main>
      <div className="container">
        <SearchCompanyForm />
      </div>
      <CategoryServices />
    </main>
  );
}
