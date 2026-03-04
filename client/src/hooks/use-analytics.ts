import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useHealthScore() {
  return useQuery({
    queryKey: [api.analytics.healthScore.path],
    queryFn: async () => {
      const res = await fetch(api.analytics.healthScore.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch health score");
      return api.analytics.healthScore.responses[200].parse(await res.json());
    },
  });
}

export function useForecast() {
  return useQuery({
    queryKey: [api.analytics.forecast.path],
    queryFn: async () => {
      const res = await fetch(api.analytics.forecast.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch forecast");
      return api.analytics.forecast.responses[200].parse(await res.json());
    },
  });
}
