import type { AiRecommendations } from "@/features/recommendations/types";
import { ApiService } from "@/shared/lib/api-service";

export const getAiRecommendations = async () => {
  return await ApiService<AiRecommendations | null>({
    method: "GET",
    url: "/api/recommendations",
  });
};
