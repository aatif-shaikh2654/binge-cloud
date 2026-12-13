import "server-only";

import { searchAnime } from "@/features/anime/services/anilist.service";
import type { AniListMedia } from "@/features/anime/types/anilist";
import { History } from "@/features/history/server/History";
import { User } from "@/features/auth/server/User";
import { searchMedia } from "@/features/media/services/all.service";
import type { TMDBMovie } from "@/features/media/types/tmdb";
import { getCachedRow, setCachedRow } from "@/features/recommendations/server/cache";
import { Recommendation } from "@/features/recommendations/server/Recommendation";
import { Watchlist } from "@/features/watchlist/server/Watchlist";
import type { AiRecommendations, RecKind } from "@/features/recommendations/types";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { ChatGroq } from "@langchain/groq";
import { createHash } from "node:crypto";
import { z } from "zod";

const PICK_COUNT = 12;
const MIN_GAP_MS = 24 * 60 * 60 * 1000;

const PicksSchema = z.object({
  theme: z
    .string()
    .describe(
      "A 2-4 word lowercase phrase that completes 'Because you love ...' and names the user's taste, e.g. 'slow-burn crime dramas' or 'mind-bending sci-fi'. No titles, no quotes, and no filler words like 'series', 'shows' or 'movies'.",
    ),
  picks: z
    .array(
      z.object({
        title: z.string().describe("The official English or original release title"),
        year: z.number().int().nullable().describe("First release year, or null if unsure"),
      }),
    )
    .describe(`Exactly ${PICK_COUNT} recommendations, best match first`),
});

const KIND_LABEL: Record<RecKind, string> = {
  movie: "movies",
  tv: "TV series (live action or western animation, not anime)",
  anime: "Japanese anime (series or films)",
};

const prompt = ChatPromptTemplate.fromMessages([
  [
    "system",
    `You are the recommendation engine of a streaming app. You pick titles a specific viewer will love, based on what they watched, saved and searched for.
Rules:
- Recommend only {kindLabel}.
- Never recommend anything listed under "Watched" or "Saved".
- Prefer titles that match the tone, themes and pacing of their most recent viewing, not just the genre.
- Today is {today}. Recommend the newest titles you know of: strongly prefer ones released in the last two years, and include older titles only if there are not enough recent ones that fit.
- Mix big recent releases with a few strong lesser-known picks. Only real, released titles.
- Use the exact official title so it can be looked up in a catalogue.`,
  ],
  [
    "human",
    `Watched (most recent first):
{watched}

Saved for later:
{saved}

Recent searches:
{searches}

Recommend {count} {kindLabel}.`,
  ],
]);

function getModel() {
  return new ChatGroq({
    model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
    temperature: 0.7,
    maxRetries: 1,
  });
}

interface TasteProfile {
  kind: RecKind;
  watched: { id: number; media_type: RecKind; title: string }[];
  saved: { id: number; media_type: RecKind; title: string }[];
  searches: string[];
}

async function loadTasteProfile(userId: string): Promise<TasteProfile | null> {
  const [history, watchlist, user] = await Promise.all([
    History.find({ userId }).sort({ watchedAt: -1 }).limit(25).lean(),
    Watchlist.find({ userId }).sort({ createdAt: -1 }).limit(25).lean(),
    User.findById(userId).select("recentSearches").lean(),
  ]);

  const watched = history.map((h) => ({ id: h.id, media_type: h.media_type, title: h.title }));
  const saved = watchlist
    .map((w) => ({ id: w.id, media_type: w.media_type, title: w.title || w.name || "" }))
    .filter((w) => w.title);
  if (watched.length === 0 && saved.length === 0) return null;

  const counts: Record<RecKind, number> = { movie: 0, tv: 0, anime: 0 };
  (watched.length > 0 ? watched.slice(0, 12) : saved).forEach((i) => counts[i.media_type]++);
  const kind = (Object.keys(counts) as RecKind[]).reduce((a, b) => (counts[b] > counts[a] ? b : a));

  return { kind, watched, saved, searches: user?.recentSearches ?? [] };
}

const yearOf = (date?: string) => (date ? Number(date.slice(0, 4)) : null);

async function resolvePicks(
  kind: RecKind,
  picks: { title: string; year: number | null }[],
  exclude: Set<number>,
): Promise<TMDBMovie[] | AniListMedia[]> {
  const seen = new Set(exclude);

  if (kind === "anime") {
    const found = await Promise.all(
      picks.map((p) => searchAnime(p.title, 1, 3).then((r) => r.media?.[0] ?? null).catch(() => null)),
    );
    return found.filter((m): m is AniListMedia => {
      if (!m || seen.has(Number(m.id))) return false;
      seen.add(Number(m.id));
      return true;
    });
  }

  const found = await Promise.all(
    picks.map(async (p): Promise<TMDBMovie | null> => {
      try {
        const res = await searchMedia(p.title);
        const candidates = (res.results || []).filter(
          (r) => r.media_type === kind && r.poster_path,
        );
        const byYear =
          p.year != null
            ? candidates.find((r) => {
                const y = yearOf(r.release_date || r.first_air_date);
                return y != null && Math.abs(y - p.year!) <= 1;
              })
            : undefined;
        const match = byYear ?? candidates[0];
        return match ? { ...match, media_type: kind } : null;
      } catch {
        return null;
      }
    }),
  );
  return found.filter((m): m is TMDBMovie => {
    if (!m || seen.has(m.id)) return false;
    seen.add(m.id);
    return true;
  });
}

const formatList = (items: { title: string; media_type: string }[]) =>
  items.length ? items.map((i) => `- ${i.title} (${i.media_type})`).join("\n") : "(none)";

export async function getAiRecommendations(userId: string): Promise<AiRecommendations | null> {
  if (!process.env.GROQ_API_KEY) return null;

  const cached = await getCachedRow(userId);
  if (cached) return cached.row;

  const { row, ttlMs } = await loadOrGenerate(userId);
  await setCachedRow(userId, row, ttlMs);
  return row;
}

async function loadOrGenerate(
  userId: string,
): Promise<{ row: AiRecommendations | null; ttlMs: number }> {
  const profile = await loadTasteProfile(userId);
  if (!profile) return { row: null, ttlMs: MIN_GAP_MS };

  const fingerprint = createHash("sha1")
    .update(
      JSON.stringify([
        profile.watched.map((w) => `${w.media_type}:${w.id}`).sort(),
        profile.saved.map((s) => `${s.media_type}:${s.id}`).sort(),
        profile.searches.map((t) => t.toLowerCase()).sort(),
      ]),
    )
    .digest("hex");

  const exclude = new Set(
    [...profile.watched, ...profile.saved]
      .filter((i) => i.media_type === profile.kind)
      .map((i) => i.id),
  );
  const toRow = (doc: { kind?: RecKind; theme?: string; items: unknown[] } | null) => {
    if (!doc?.kind || !doc.theme) return null;
    const items = (doc.items as { id: number | string }[]).filter(
      (m) => !exclude.has(Number(m.id)),
    );
    return items.length >= 4
      ? ({ kind: doc.kind, theme: doc.theme, items } as AiRecommendations)
      : null;
  };

  const saved = await Recommendation.findOne({ userId }).lean();
  const now = new Date();
  const nextCallAt = saved ? saved.attemptedAt.getTime() + MIN_GAP_MS : 0;
  const changed = !saved || !saved.kind || saved.fingerprint !== fingerprint;
  if (!changed) return { row: toRow(saved), ttlMs: MIN_GAP_MS };
  if (now.getTime() < nextCallAt) {
    return { row: toRow(saved), ttlMs: nextCallAt - now.getTime() };
  }

  // Claim the attempt first so two tabs can't both call the AI
  try {
    const claimed = await Recommendation.findOneAndUpdate(
      saved ? { userId, attemptedAt: saved.attemptedAt } : { userId, attemptedAt: { $exists: false } },
      { $set: { attemptedAt: now } },
      { upsert: !saved, new: true },
    );
    if (!claimed) return { row: toRow(saved), ttlMs: 0 };
  } catch {
    return { row: toRow(saved), ttlMs: 0 };
  }

  try {
    const chain = prompt.pipe(
      getModel().withStructuredOutput(PicksSchema, { name: "recommendations" }),
    );
    const result = await chain.invoke({
      kindLabel: KIND_LABEL[profile.kind],
      today: now.toISOString().slice(0, 10),
      count: PICK_COUNT,
      watched: formatList(profile.watched),
      saved: formatList(profile.saved),
      searches: profile.searches.length ? profile.searches.join(", ") : "(none)",
    });

    const items = await resolvePicks(profile.kind, result.picks.slice(0, PICK_COUNT), exclude);
    if (items.length < 4) return { row: toRow(saved), ttlMs: MIN_GAP_MS };

    const row = { kind: profile.kind, theme: result.theme.trim(), items };
    await Recommendation.updateOne(
      { userId },
      { $set: { ...row, fingerprint, generatedAt: now } },
    );
    return { row: row as AiRecommendations, ttlMs: MIN_GAP_MS };
  } catch (error) {
    console.error("[AI recommendations] generation failed:", error);
    return { row: toRow(saved), ttlMs: MIN_GAP_MS };
  }
}
