# 🚨 SL Live Alerts — Sri Lanka Super PWA Platform

ශ්‍රී ලංකාව සඳහා ස්වයංක්‍රීයව යාවත්කාලීන වන (Auto-Updating) සජීවී හදිසි තොරතුරු, ජලාශ/ගංගා ජල මට්ටම්, කාලගුණ රේඩාර්, වාහන තදබද සිතියම සහ Offline SOS වෙබ් යෙදුම (Super PWA).

---

## ✨ ප්‍රධාන පහසුකම් (Key Features)

1. **භාෂා 3ක පූර්ණ සහාය:** `සිංහල | English | தமிழ்` (UI, Alerts, Weather, Water Levels, Emergency Numbers).
2. **Themes 5ක් + Dark/Light Mode:**
   - `Midnight Command` (Default Dark)
   - `Clean Daylight` (Light)
   - `Cyber Emerald`
   - `Ocean Pulse`
   - `High-Contrast Alert`
3. **Near Me Water Risk (48 Sri Lankan Water Bodies):**
   - නච්චාදූව, කලා වැව, පදවිය, රාජාංගණය, පරාක්‍රම සමුද්‍රය, මින්නේරිය, කවුඩුල්ල, සේනානායක සමුද්‍රය, වික්ටෝරියා, රන්දෙණිගල, කොත්මලේ, මාදුරු ඔය, උඩවලව, කැලණි/කළු/මහවැලි/ගිං/නිල්වලා/වලවේ ගංගා ඇතුළු ජලාශ, වැව් සහ ගංගා **48ක්**.
   - **Haversine Formula** මඟින් GPS/දිස්ත්‍රික්කයට **ළඟම ඇති 3** දුර (`km`) සමඟ.
   - **Open-Meteo Flood API (GloFAS)** සජීවී River Discharge (`m³/s`) + වාන් දොරටු තත්ත්වය + ගංවතුර බලපෑම් මට්ටම (`🟢 Normal` / `🟡 Watch` / `🔴 Flood Risk`).
4. **Live Weather Dashboard (Open-Meteo Free API):**
   - උෂ්ණත්වය (°C), Feels Like, Humidity %, Wind km/h, **දැන් වහිනවද නැද්ද**, පැය 24 වැසි සම්භාවිතාව සහ දින 7 අනාවැකිය.
5. **Live Map & Traffic:**
   - **Google Maps Traffic Mode** (Dark/Light custom Midnight JSON style — `VITE_GOOGLE_MAPS_API_KEY` ඇති විට).
   - **Free Leaflet Fallback** (CartoDB Dark/Light + Color-coded water & alert markers + nearest-3 links).
   - **Windy Live Rain & Wind Radar** Tab.
6. **Community Comments, Reactions & Votes:**
   - Login නැතිව නම සහ පණිවිඩය දමා Comments (15s rate-limit සමඟ), Reactions (`👍 ⚠️ 🙏 🔥`), සහ Votes (`✅ Still Active` / `🟢 Resolved`).
   - **Firebase Firestore** සම්බන්ධ නොකළත් `localStorage` fallback මඟින් error නොවී වැඩ කරයි.
7. **Viral 9:16 WhatsApp Status Poster Generator:**
   - ඕනෑම Alert / ජලාශ කාඩ්පතකින් 9:16 PNG Status Image එකක් `html-to-image` මඟින් Download කරන්න + **Share on WhatsApp**.
8. **Offline SOS & 1-Tap Dialer:**
   - නිල හදිසි අංක 15ක් (`119, 1990, 117, 110, 1987, 1910, 1939, 1969, 1919, 1929, 1938, 1912...`) Search සමඟ `<a href="tel:...">`.
   - Offline **Web Audio SOS Siren**, **SOS Morse Code (`••• --- •••`)**, **Full-Screen White Flashlight**, සහ **Copy/Share GPS**.
9. **PWA 1-Tap Install:**
   - ඉහළින් සහ පහළින්ම **Install App** බොත්තම් (`beforeinstallprompt` Android/Chrome + iOS Safari guide popup).
10. **Auto-Update Pipeline:**
    - `scripts/fetch_alerts.py` + `.github/workflows/update_alerts.yml` (සෑම විනාඩි 15කට වරක් `public/data/alerts.json` සහ `public/data/water_levels.json` යාවත්කාලීන කරයි).

---

## 💻 Local Setup

```bash
# 1. Install dependencies
npm install

# 2. (Optional) Copy env template and fill in your keys
cp .env.example .env

# 3. (Optional) Run Python data pipeline manually
python scripts/fetch_alerts.py

# 4. Run development server
npm run dev

# 5. Production build
npm run build
```

> **Windows PowerShell Note:** If `npm.ps1` is blocked by execution policy, use `npm.cmd install`, `npm.cmd run build`, and `npm.cmd run dev`.

---

## 🔑 API Keys Setup (Optional — App works 100% even without them!)

| Key | Where to set | Purpose |
|-----|--------------|---------|
| `GEMINI_API_KEY` | **GitHub Repo → Settings → Secrets → Actions** | Auto-translate RSS news into Sinhala/English/Tamil every 15 mins |
| `VITE_GOOGLE_MAPS_API_KEY` | `.env` / **Cloudflare Pages Env Vars** | Enables Google Maps `TrafficLayer` + Midnight Dark JSON style |
| `VITE_FIREBASE_*` | `.env` / **Cloudflare Pages Env Vars** | Syncs live Comments, Reactions & Votes across all users |
| `VITE_SITE_URL` | `.env` / **Cloudflare Pages Env Vars** | Shown on 9:16 WhatsApp Status Posters & share links |

### Firebase Firestore Rules (Recommended Free Setup)
Create a Firebase Project → Firestore Database → paste these basic rules:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /engagement/{itemId} {
      allow read, write: if true;
    }
    match /comments/{itemId}/entries/{commentId} {
      allow read: if true;
      allow create: if request.resource.data.name is string
                    && request.resource.data.name.size() <= 40
                    && request.resource.data.message is string
                    && request.resource.data.message.size() <= 280;
    }
  }
}
```

---

## 🚀 GitHub + Cloudflare Pages නොමිලේ Deploy කරන ආකාරය

1. **GitHub Repository එකක් සාදා code push කරන්න:**
   ```bash
   git init
   git add .
   git commit -m "feat: initial SL Live Alerts Super PWA"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/sl-live-alerts.git
   git push -u origin main
   ```
2. **GitHub Actions Auto-Update සක්‍රීය කරන්න:**
   - GitHub Repo → **Settings → Actions → General → Workflow permissions** → **Read and write permissions** තෝරා Save කරන්න.
   - **Settings → Secrets and variables → Actions → New repository secret** → `GEMINI_API_KEY` එකතු කරන්න (Google AI Studio නොමිලේ ලබාගත හැක).
3. **Cloudflare Pages (100% Free Unlimited Bandwidth):**
   - [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages → Create → Pages → Connect to Git**.
   - ඔබේ `sl-live-alerts` GitHub repo එක තෝරන්න.
   - Build settings:
     - **Framework preset:** `Vite`
     - **Build command:** `npm run build`
     - **Build output directory:** `dist`
   - (Optional) **Environment variables** යටතේ `VITE_GOOGLE_MAPS_API_KEY`, `VITE_FIREBASE_*`, `VITE_SITE_URL` දමා **Save and Deploy** ඔබන්න!
   - GitHub Actions විනාඩි 15කට වරක් JSON files push කරන විට Cloudflare Pages ස්වයංක්‍රීයව අලුත් දත්ත සමඟ deploy වේ.

---

## 🛡️ Security & Disclaimer
- Zero API keys are hardcoded anywhere in the codebase.
- `.env` is ignored via `.gitignore`.
- For life-threatening emergencies in Sri Lanka, always dial **119** (Police), **117** (DMC), or **1990** (Suwa Seriya Ambulance) immediately.
