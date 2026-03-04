import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useSuggestions() {
  return useQuery({
    queryKey: [api.insights.suggestions.path],
    queryFn: async () => {
      const res = await fetch(api.insights.suggestions.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch suggestions");
      return api.insights.suggestions.responses[200].parse(await res.json());
    },
  });
}

export function useGenerateSuggestions() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.insights.generateSuggestions.path, {
        method: api.insights.generateSuggestions.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to generate suggestions");
      return api.insights.generateSuggestions.responses[200].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.insights.suggestions.path] }),
  });
}
