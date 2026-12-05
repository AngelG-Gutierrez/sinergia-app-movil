import { useQuery } from "@tanstack/react-query";
import { ExerciseCatalogItem } from "../../domain/entities/prescriptions.entity";
import { prescriptionsRepository } from "../../infraestructure/di/prescriptions.di";

export const EXERCISE_CATALOG_QUERY_KEY = ["exercises", "catalog"] as const;

export function useExerciseCatalog(enabled = true) {
  return useQuery<ExerciseCatalogItem[], Error>({
    queryKey: EXERCISE_CATALOG_QUERY_KEY,
    queryFn: () => prescriptionsRepository.getExerciseCatalog(),
    enabled,
    staleTime: 1000 * 60 * 30,
    gcTime: 1000 * 60 * 60,
  });
}
