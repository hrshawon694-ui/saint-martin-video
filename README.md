# সেন্ট মার্টিন — Remotion ম্যাপ-ভিডিও (1080×1920, 30fps)

    npm install
    npm run data      # Natural Earth সীমানা (বাংলাদেশ, মিয়ানমার) নামায়; একবারই
    npm run studio    # প্রিভিউ
    npm run render    # চূড়ান্ত MP4 -> out/saint_martin.mp4

ফ্রেম মিস/কালো টাইল/delayRender timeout হলে:

    npm run render -- --concurrency=1 --timeout=120000

(`--concurrency=1` একবারে একটি ফ্রেম প্রসেস করে, টাইল ডাউনলোডে চাপ কমে, রেন্ডার ধীর হয়; `--timeout=120000` প্রতি ফ্রেমে টাইলের জন্য ২ মিনিট অপেক্ষা করতে দেয়, ডিফল্ট ৩০ সেকেন্ড।)

Studio প্রিভিউ রিয়েল-টাইমে চলে বলে টাইল না এলে কালো দেখাতে পারে; `npm run render` প্রতি ফ্রেমে টাইল লোড হওয়া পর্যন্ত অপেক্ষা করে। Studio-তে টাইমলাইন একবার ধীরে স্ক্রাব করলে টাইল ক্যাশ হয়।

- সব সময়/ক্যামেরা/টেক্সট/রং/স্থান: `src/config.ts` (সময় আসে `src/data/cues.json` ← SRT)
- `npm run check` — টাইমিং ও নিয়ম যাচাই
- বিন্দুগুলো (`PLACES`) আনুমানিক; প্রিভিউতে স্যাটেলাইটের সঙ্গে মিলিয়ে সরান

## ক্রেডিট / ডিসক্রিপশন নোট
Imagery © Esri · Borders: Natural Earth (public domain) · Figures: Banglapedia, ITLOS, Daily Star, Irrawaddy, Financial Express, bdnews24, Dawn · কোনো ব্যক্তির ছবি ব্যবহার হয়নি।
