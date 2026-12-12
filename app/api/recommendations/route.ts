import { AsyncWrapper, ErrorHandler } from "@/shared/lib/api-handler";
import { getUserFromCookies } from "@/features/auth/server/auth";
import { getAiRecommendations } from "@/features/recommendations/server/recommend";
import { NextResponse } from "next/server";

export const GET = AsyncWrapper(async () => {
  const decodedToken = await getUserFromCookies();
  const userId = decodedToken?.id;
  if (!userId) throw new ErrorHandler(401, "Unauthorized");

  try {
    return NextResponse.json(await getAiRecommendations(userId));
  } catch (error) {
    console.error("[AI recommendations] failed:", error);
    return NextResponse.json(null);
  }
});
