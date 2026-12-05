import { httpClient } from "@/core/api/axios.adapter";
import { useQuery } from "@tanstack/react-query";
import { ImageSourcePropType } from "react-native";

export interface ClinicServiceApiItem {
  id: string;
  title: string;
  description: string;
  price: number | string;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface PhysioServiceItem {
  id: string;
  title: string;
  description: string;
  cost: string;
  backgroundImage?: ImageSourcePropType | string;
}

export const CLINIC_SERVICES_QUERY_KEY = ["clinic-services"] as const;

export const formatMxnCost = (price: number | string): string => {
  const numericPrice = typeof price === "number" ? price : Number(price);
  if (Number.isNaN(numericPrice)) {
    return String(price);
  }

  return `${numericPrice.toLocaleString("es-MX", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} MXN`.replace(/^/, "$");
};

export function useClinicServicesQuery(enabled = true) {
  return useQuery<PhysioServiceItem[], Error>({
    queryKey: CLINIC_SERVICES_QUERY_KEY,
    queryFn: async () => {
      const response = await httpClient.get<
        ClinicServiceApiItem[] | { data?: ClinicServiceApiItem[] }
      >("/clinic-services");

      const list = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
          ? response.data
          : [];

      return list
        .filter((item) => item.active !== false)
        .map((item) => ({
          id: item.id,
          title: item.title,
          description: item.description,
          cost: formatMxnCost(item.price),
        }));
    },
    enabled,
    staleTime: 1000 * 60 * 10,
  });
}
