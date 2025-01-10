import Action from "@/components/Action/Action";
import AllServices from "@/components/AllServices/AllServices";
import CategoryServices from "@/components/CategoryServices/CategoryServices";
import FeedbackAll from "@/components/FeedbackAll/FeedbackALl";
import HowItIsWork from "@/components/HowItsWork/HowItIsWork";
import Progress from "@/components/Progress/Progress";
import QuestionsAnswers from "@/components/QuestionAnwswers/QuestionsAnswers";
import SearchCompanyForm from "@/components/SearchCompanyForm/SearchCompanyForm";
import TopCompanies from "@/components/TopCompanies/TopCompanies";
import { api } from "../axios";
import Footer from "@/components/Footer/Footer";

export default async function Page() {
  const categoriesData = await api.get("/directories/categories/");
  const categories = await categoriesData.data.results;

  const companiesData = await api.get("/pages/main/");
  const topCompanies = companiesData.data.results;
  return (
    <>
      <div className="container">
        <SearchCompanyForm />
      </div>
      <CategoryServices categories={categories} />
      <TopCompanies topCompanies={topCompanies} />
      <HowItIsWork />
      <Progress />
      <AllServices />
      <FeedbackAll />
      <QuestionsAnswers />
      <Action />
      <Footer />
    </>
  );
}
