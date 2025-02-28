"use client";
import React from "react";
import Sidebar from "./components/sidebar/SIdebar";
import { useQuery } from "@tanstack/react-query";
import { getUserApi } from "./api/api";

export type User = {
  first_name: string;
  last_name: string;
  avatar: string;
  phone: string;
};

const AccountLayout = ({ children }: { children: React.ReactNode }) => {
  const { data } = useQuery({
    queryKey: ["user-me"],
    queryFn: () => getUserApi(),
    select: (data) => data.data,
  });

  return (
    <div className="bg-[#F5F5F5]">
      <div className="container">
        <div className="flex flex-row justify-between gap-6">
          <div className="w-3/12 mobile:w-full">
            <Sidebar user={data as User} />
          </div>
          <div className="w-9/12 borders mobile:hidden">{children}</div>
        </div>
      </div>
    </div>
  );
};

export default AccountLayout;
