"use client";
import React, { useEffect } from "react";
import Sidebar from "./components/sidebar/SIdebar";
import { useQuery } from "@tanstack/react-query";
import { getUserApi } from "./api/api";
import { useReservationContext } from "@/Context/ReservationContext";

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

  const { isMobile, setIsMobile, isSidebarOpen, setIsSidebarOpen } =
    useReservationContext();

  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);

    return () => {
      window.removeEventListener("resize", checkScreenSize);
    };
  }, [setIsMobile]);

  return (
    <div className="bg-[#F5F5F5]">
      <div className={isMobile ? "" : "container"}>
        <div className="flex flex-row justify-between gap-6">
          {/* Sidebar */}
          <div
            className={`w-3/12 mobile:w-full ${
              isMobile && !isSidebarOpen ? "hidden" : "block"
            }`}
          >
            <Sidebar
              user={data as User}
              onItemClick={() => isMobile && setIsSidebarOpen(false)}
            />
          </div>

          {/* Content */}
          <div
            className={`w-9/12 mobile:w-full borders ${
              isMobile && isSidebarOpen ? "hidden" : "block"
            }`}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountLayout;
