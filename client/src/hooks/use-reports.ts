import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useMonthlyReports() {
  return useQuery({
    queryKey: [api.reports.monthly.path],
    queryFn: async () => {
      const res = await fetch(api.reports.monthly.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch monthly reports");
      return api.reports.monthly.responses[200].parse(await res.json());
    },
  });
}

export function useGenerateMonthlyReport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.reports.generateMonthly.path, {
        method: api.reports.generateMonthly.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to generate report");
      return api.reports.generateMonthly.responses[200].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.reports.monthly.path] }),
  });
}
