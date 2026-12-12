import "server-only";

import type { AiRecommendations } from "@/features/recommendations/types";
import { Redis } from "@upstash/redis";

const redis =
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
    ? new Redis({
        url: process.env.UPSTASH_REDIS_REST_URL,
        token: process.env.UPSTASH_REDIS_REST_TOKEN,
      })
    : null;

type Entry = { row: AiRecommendations | null };
const memory = new Map<string, { entry: Entry; expires: number }>();
const keyFor = (userId: string) => `ai-recs:${userId}`;

export async function getCachedRow(userId: string): Promise<Entry | null> {
  try {
    if (redis) return await redis.get<Entry>(keyFor(userId));
    const hit = memory.get(keyFor(userId));
    return hit && hit.expires > Date.now() ? hit.entry : null;
  } catch {
    return null;
  }
}

export async function setCachedRow(userId: string, row: AiRecommendations | null, ttlMs: number) {
  if (ttlMs <= 0) return;
  try {
    if (redis) await redis.set(keyFor(userId), { row }, { px: ttlMs });
    else memory.set(keyFor(userId), { entry: { row }, expires: Date.now() + ttlMs });
  } catch {}
}

export async function invalidateRecommendations(userId: string) {
  try {
    if (redis) await redis.del(keyFor(userId));
    else memory.delete(keyFor(userId));
  } catch {}
}
