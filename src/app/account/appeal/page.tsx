"use client";
import { useQuery } from "@tanstack/react-query";
import React from "react";
import { getAppeals } from "../api/api";
import Content from "../components/content/Content";

export default function MyAppeal() {
  const { data } = useQuery({
    queryKey: ["appeal"],
    queryFn: () => getAppeals(),
  });

  console.log(data?.data.results);
  return (
    <div>
      <Content></Content>
      <div></div>
    </div>
  );
}
