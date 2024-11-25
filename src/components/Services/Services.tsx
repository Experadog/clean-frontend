"use client";
import { api } from "@/app/axios";
import { CategoryType } from "@/app/company-list/types";
import { useQuery } from "@tanstack/react-query";
import React from "react";

export default function Services() {
  const { data } = useQuery({
    queryKey: ["services-all"],
    queryFn: () => api.get("/directories/categories-all/"),
    select: (data) => data.data,
  });
  return (
    <div className="container mx-auto">
      <div>Services</div>
      <div>
        {data?.results.map((category: CategoryType) => {
          return (
            <div key={category.id}>
              <p className="text-center text-xs">{category.name_ru}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
