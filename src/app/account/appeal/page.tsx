import { useQuery } from "@tanstack/react-query";
import React from "react";
import { getAppeals } from "../api/api";
import Content from "../components/content/Content";
import Appeal from "./Appeal";

export default async function Page() {
  const data = await getAppeals();
  const appeals = await data.data.results;
  return <Appeal appeals={appeals} />;
}
