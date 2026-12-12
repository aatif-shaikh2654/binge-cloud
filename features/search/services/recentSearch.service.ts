import { ApiService } from "@/shared/lib/api-service";

export const getRecentSearches = async () => {
  return await ApiService<string[]>({
    method: "GET",
    url: "/api/user/recent-searches",
  });
};

export const saveRecentSearches = async (terms: string[]) => {
  return await ApiService<string[]>({
    method: "PUT",
    url: "/api/user/recent-searches",
    payload: { terms },
  });
};
