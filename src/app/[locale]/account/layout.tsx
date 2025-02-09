"use client";
import React from "react";
import Sidebar from "./components/sidebar/SIdebar";
import { useQuery } from "@tanstack/react-query";
import { getUserApi } from "./api/api";

export type User = {
  id: number;
  first_name: string;
  avatar: string;
};

const AccountLayout = ({ children }: { children: React.ReactNode }) => {
  const { data } = useQuery({
    queryKey: ["user-me"],
    queryFn: () => getUserApi(),
    select: (data) => data.data,
  });

  return (
    <div className="bg-[#F5F5F5] pb-4">
      <div className="container">
        <div className="flex flex-row justify-between gap-6 pt-6">
          <div className="w-3/12">
            <Sidebar user={data as User} />
          </div>
          <div className="w-9/12 borders">{children}</div>
        </div>
      </div>
    </div>
  );
};

export default AccountLayout;
