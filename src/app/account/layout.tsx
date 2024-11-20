"use client";
import React, { useEffect, useState } from "react";
import { api } from "../axios";
import Sidebar from "./components/sidebar/SIdebar";

export type User = {
  id: number;
  first_name: string;
  avatar: string;
};

const AccountLayout = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User>();
  useEffect(() => {
    api
      .get(`/users/me/`, {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("access")}`,
        },
      })
      .then((res) => {
        setUser(res.data);
        sessionStorage.setItem("user", JSON.stringify(res.data));
      });
  });
  return (
    <div className="container">
      <div className="flex flex-row justify-between gap-4 pt-7">
        <div className="w-3/12">
          <Sidebar user={user as User} />
        </div>
        <div className="w-9/12 borders">{children}</div>
      </div>
    </div>
  );
};

export default AccountLayout;
