import Action from "@/components/Action/Action";
import AllServices from "@/components/AllServices/AllServices";
import CategoryServices from "@/components/CategoryServices/CategoryServices";
import FeedbackAll from "@/components/FeedbackAll/FeedbackALl";
import HowItIsWork from "@/components/HowItsWork/HowItIsWork";
import Progress from "@/components/Progress/Progress";
import QuestionsAnswers from "@/components/QuestionAnwswers/QuestionsAnswers";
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
      <Progress />
      <AllServices />
      <FeedbackAll />
      <QuestionsAnswers />
      <Action />
    </>
  );
}
