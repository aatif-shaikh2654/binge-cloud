import { AsyncWrapper, ErrorHandler } from "@/shared/lib/api-handler";
import { getUserFromCookies } from "@/features/auth/server/auth";
import { HistoryItem } from "@/features/history/store/useHistoryStore";
import { History } from "@/features/history/server/History";
import mongoose from "mongoose";
import { invalidateRecommendations } from "@/features/recommendations/server/cache";
import { NextResponse } from "next/server";

export const POST = AsyncWrapper(async (req) => {
  const decodedToken = await getUserFromCookies();
  const userId = decodedToken?.id;
  if (!userId) throw new ErrorHandler(401, "Unauthorized");

  const body = await req.json();
  const items = Array.isArray(body) ? body : [];

  if (items.length > 0) {
    const userObjectId = new mongoose.Types.ObjectId(userId);
    const bulkOps = items.map((item: HistoryItem) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars
      const { _id, createdAt, updatedAt, __v, watchedEpisodes, ...cleanItem } = item as any;
      return {
        updateOne: {
          filter: {
            userId: userObjectId,
            id: item.id,
            media_type: item.media_type,
          },
          update: {
            $set: { ...cleanItem, userId: userObjectId },
            ...(Array.isArray(watchedEpisodes) && watchedEpisodes.length > 0
              ? { $addToSet: { watchedEpisodes: { $each: watchedEpisodes } } }
              : {}),
          },
          upsert: true,
        },
      };
    });
    const result = await History.bulkWrite(bulkOps);
    if (result.upsertedCount > 0) await invalidateRecommendations(userId);
  }

  const history = await History.find({ userId }).sort({ watchedAt: -1 });
  return NextResponse.json(history);
});
