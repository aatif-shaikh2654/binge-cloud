import { AsyncWrapper, ErrorHandler } from "@/shared/lib/api-handler";
import { getUserFromCookies } from "@/features/auth/server/auth";
import { User } from "@/features/auth/server/User";
import { normalizeRecentSearches } from "@/features/search/utils/recentSearches";
import { invalidateRecommendations } from "@/features/recommendations/server/cache";
import { NextResponse } from "next/server";

const requireUserId = async () => {
  const decodedToken = await getUserFromCookies();
  const userId = decodedToken?.id;
  if (!userId) throw new ErrorHandler(401, "Unauthorized");
  return userId;
};

export const GET = AsyncWrapper(async () => {
  const userId = await requireUserId();
  const user = await User.findById(userId).select("recentSearches");
  if (!user) throw new ErrorHandler(401, "Unauthorized");
  return NextResponse.json(user.recentSearches ?? []);
});

export const PUT = AsyncWrapper(async (req) => {
  const userId = await requireUserId();
  const body = await req.json().catch(() => null);
  if (!Array.isArray(body?.terms)) {
    throw new ErrorHandler(400, "Expected { terms: string[] }");
  }
  const terms = normalizeRecentSearches(body.terms);
  const user = await User.findByIdAndUpdate(
    userId,
    { $set: { recentSearches: terms } },
    { new: true },
  ).select("recentSearches");
  if (!user) throw new ErrorHandler(401, "Unauthorized");
  await invalidateRecommendations(userId);
  return NextResponse.json(user.recentSearches ?? []);
});
