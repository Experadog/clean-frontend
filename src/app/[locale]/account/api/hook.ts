import { ApiResponse } from "@/app/types";
import { useQuery } from "@tanstack/react-query";
import { ServicesAdditionalDetails } from "../appeal/types";
import { getCategoriesForAppeal, getOrderTypes, getServicesAdditionalDetails, getTypesOfAppeals, getTypesOfRooms } from "./api";



export const useOrderTypes = () => {
  return useQuery<ApiResponse<{ id: number; name: string }>>({
    queryKey: ['orderTypes'],
    queryFn: getOrderTypes,
    staleTime: 5 * 60 * 1000,
  });
};

export const useTypesOfAppeals = () => {
  return useQuery<ApiResponse<{ id: number; name: string; by_default: boolean }>>({
    queryKey: ['typesOfAppeals'],
    queryFn: getTypesOfAppeals,
    staleTime: 5 * 60 * 1000,
  });
};

export const useTypesOfRooms = () => {
  return useQuery<ApiResponse<{ id: number; name_ky: string; name_en: string; name_ru: string; }>>({
    queryKey: ['typesOfRooms'],
    queryFn: getTypesOfRooms,
    staleTime: 5 * 60 * 1000,
  });
};

export const useCategoriesForAppeal = () => {
  return useQuery<ApiResponse<{ id: number; name_ky: string; name_en: string; name_ru: string; }>>({
    queryKey: ['categoriesForAppeal'],
    queryFn: getCategoriesForAppeal,
    staleTime: 5 * 60 * 1000,
  });
};

export const useServicesAdditionalDetails = () => {
  return useQuery<ApiResponse<ServicesAdditionalDetails>>({
    queryKey: ['servicesAdditionalDetails'],
    queryFn: getServicesAdditionalDetails,
    staleTime: 5 * 60 * 1000,
  });
};