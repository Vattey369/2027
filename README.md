# Romantic New Year Surprise Website (Customizable Girlfriend Edition)

A ready-to-sell static website template with interactive fireworks, heart-shaped bursts, dual-timezone live clocks, a customizable love letter, a movie-night spotlight, an embedded YouTube song player, and interactive wish cards.

## How to Customize for Each Buyer (30 Seconds)

Open **`config.js`** and edit:
1. **`recipientName`**: The girlfriend's name (e.g. `"Sophia"`).
2. **`personA` & `personB`**: Their names/flags and IANA timezones (e.g. `"America/New_York"`, `"Europe/Paris"`, `"Asia/Phnom_Penh"`).
3. **`letterParagraphs` & `letterQuote`**: The buyer's personal love letter.
4. **`movieSection`** & **`songSection`**: Update the movie title/link and YouTube video ID (`youtubeVideoId`), or set `enabled: false` to hide either section.
5. **`dreams`**: The 4 interactive wish cards.

No HTML or CSS editing needed!

## How to Host (Free)
- **Vercel**: Upload or connect the GitHub repo at [vercel.com](https://vercel.com) (Framework: `Other`, Output Directory: `.`).
- **GitHub Pages**: Push files to a repo → **Settings → Pages** → Deploy from `main` / `/ (root)`.
- **Render**: Create a **New Static Site** → Leave **Build Command** empty → **Publish Directory**: `.`.
