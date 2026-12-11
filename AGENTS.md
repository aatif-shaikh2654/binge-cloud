<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Never name the data providers

Do not mention TMDB or AniList (or "The Movie Database") anywhere visible: UI text, page metadata, error/log messages, README/docs, new code comments, commit messages, PR descriptions, or chat replies. Use neutral wording like "media service" or "anime service". Existing internal identifiers and file names stay as they are — don't rename them.
