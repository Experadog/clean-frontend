import Action from "@/components/Action/Action";
import AllServices from "@/components/AllServices/AllServices";
import CategoryServices from "@/components/CategoryServices/CategoryServices";
import FeedbackAll from "@/components/FeedbackAll/FeedbackALl";
import HowItIsWork from "@/components/HowItsWork/HowItIsWork";
import Progress from "@/components/Progress/Progress";
import QuestionsAnswers from "@/components/QuestionAnwswers/QuestionsAnswers";
import SearchCompanyForm from "@/components/SearchCompanyForm/SearchCompanyForm";
import TopCompanies from "@/components/TopCompanies/TopCompanies";
import Footer from "@/components/Footer/Footer";
import { api } from "../axios";
import { CategoryItemType } from "../types";
import { cacheIcons } from "@/utls/cacheIcons";

// const profiles = ["hiko", "john", "test"];

export default async function Page() {
  //   const handleRedirect = (username: string) => {
  //     const subdomain =
  //       process.env.NODE_ENV === "development"
  //         ? `${username}.localhost:3000` // Localhost subdomains
  //         : `${username}.front.clean.kg`;

  //     window.location.href = `http://${subdomain}`;
  //   };

  //   return (
  //     <div>
  //       <h1>Profiles List</h1>
  //       <ul>
  //         {profiles.map((username) => (
  //           <li key={username}>
  //             <button onClick={() => handleRedirect(username)}>{username}</button>
  //           </li>
  //         ))}
  //       </ul>
  //     </div>
  //   );

  const categoriesData = await api.get<{ results: CategoryItemType[] }>(
    "/directories/categories/"
  );
  const categories = await cacheIcons(categoriesData.data.results);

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
