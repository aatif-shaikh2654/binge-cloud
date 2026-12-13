import { getUserFromCookies } from "@/features/auth/server/auth";
import connectToDatabase from "@/shared/lib/db";

// Server Action wrapper: enforces auth, connects to DB, catches errors, and returns plain JSON.
export function withAuthAndDB<Args extends unknown[], ReturnType>(
  handler: (userId: string, ...args: Args) => Promise<ReturnType>,
) {
  return async (...args: Args): Promise<ReturnType | null> => {
    try {
      const user = await getUserFromCookies();
      if (!user?.id) {
        return null;
      }
      await connectToDatabase();
      const result = await handler(user.id, ...args);
      return result ? JSON.parse(JSON.stringify(result)) : null;
    } catch (error) {
      console.error("Error in server action:", error);
      return null;
    }
  };
}
