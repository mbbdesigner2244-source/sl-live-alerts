import React, { useState } from 'react';
import { UtensilsCrossed, Search, Sparkles, Loader2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { pickText } from '../../i18n/translations';

const SL_RECIPES = [
  {
    id: 'sl-kottu',
    kind: 'food',
    thumb: 'https://www.themealdb.com/images/media/meals/1529446352.jpg',
    name: { si: 'චිකන් කොත්තු (Chicken Kottu)', en: 'Sri Lankan Chicken Kottu', ta: 'இலங்கை சிக்கன் கொத்து' },
    desc: {
      si: 'ගෝදම්බ රොටී, කුකුළු මස් කරිය, බිත්තර, ලීක්ස්, කැරට් සහ කුළුබඩු මිශ්‍ර කර සාදන රසවත් කොත්තු.',
      en: 'Chopped godamba roti stir-fried with spiced chicken curry, eggs, leeks, carrots, and curry leaves.',
      ta: 'கோதம்பை ரொட்டி, கோழி கறி, முட்டை மற்றும் காய்கறிகள் சேர்த்து தயாரிக்கப்படும் சுவையான கொத்து.',
    },
  },
  {
    id: 'sl-kiribath',
    kind: 'food',
    thumb: 'https://www.themealdb.com/images/media/meals/ustsqw1468250014.jpg',
    name: { si: 'කිරිබත් & ලුණුමිරිස් (Kiribath)', en: 'Kiribath & Lunu Miris', ta: 'பாற்சோறு & லுணுமிரிஸ்' },
    desc: {
      si: 'උකු පොල් කිරි සහ ලුණු යොදා පිසගත් කිරිබත් සහ රතු ලූනු-මිරිස් කට්ට සම්බෝලය.',
      en: 'Festive Sri Lankan milk rice simmered in rich coconut milk, paired with fiery chili-onion sambol.',
      ta: 'தேங்காய்ப்பால் சேர்த்து சமைக்கப்பட்ட பாற்சோறு மற்றும் காரமான சம்பல்.',
    },
  },
  {
    id: 'sl-watalappan',
    kind: 'dessert',
    thumb: 'https://www.themealdb.com/images/media/meals/xvsurr1511719182.jpg',
    name: { si: 'වටලප්පන් (Watalappan)', en: 'Traditional Watalappan', ta: 'வட்டலாப்பம்' },
    desc: {
      si: 'කිතුල් හකුරු, පොල් කිරි, බිත්තර, කරදමුංගු සහ කජු යොදා හුමාලයෙන් පිසගත් අතුරුපස.',
      en: 'Silky steamed coconut custard sweetened with kithul jaggery, cardamom, and roasted cashews.',
      ta: 'கித்துல் கருப்பட்டி, தேங்காய்ப்பால், முட்டை மற்றும் ஏலக்காய் சேர்த்த இனிப்பு.',
    },
  },
  {
    id: 'sl-faluda',
    kind: 'drink',
    thumb: 'https://www.thecocktaildb.com/images/media/drink/vrwquq1478252802.jpg',
    name: { si: 'ශ්‍රී ලාංකික ෆලුඩා (SL Faluda)', en: 'Sri Lankan Rose Faluda', ta: 'இலங்கை பலூடா' },
    desc: {
      si: 'රෝස් සිරප්, කිරි, කස කසා ඇට, ජෙලි සහ වැනිලා අයිස්ක්‍රීම් යෙදූ සිසිල් පානය.',
      en: 'Chilled rose milk layered with basil seeds, jelly cubes, vermicelli, and vanilla ice cream.',
      ta: 'ரோஸ் சிரப், பால், சப்ஜா விதை மற்றும் ஐஸ்கிரீம் சேர்ந்த குளிர்ந்த பானம்.',
    },
  },
];

export default function RecipesHubTool() {
  const { lang, openAiWithPrompt } = useApp();
  const [cat, setCat] = useState('food'); // 'food' | 'dessert' | 'drink'
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeMeal, setActiveMeal] = useState(null);

  const searchRecipes = async (e) => {
    e?.preventDefault();
    const q = query.trim();
    if (!q) return;
    setLoading(true);
    try {
      if (cat === 'drink') {
        const res = await fetch(`https://www.thecocktaildb.com/api/json/v1/1/search.php?s=${encodeURIComponent(q)}`);
        const data = await res.json();
        setResults(
          (data.drinks || []).slice(0, 12).map((d) => ({
            id: d.idDrink,
            title: d.strDrink,
            thumb: d.strDrinkThumb,
            instructions: d.strInstructions,
            area: d.strCategory || 'Beverage',
          }))
        );
      } else {
        const url =
          cat === 'dessert' && !q
            ? 'https://www.themealdb.com/api/json/v1/1/filter.php?c=Dessert'
            : `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(q)}`;
        const res = await fetch(url);
        const data = await res.json();
        setResults(
          (data.meals || []).slice(0, 12).map((m) => ({
            id: m.idMeal,
            title: m.strMeal,
            thumb: m.strMealThumb,
            instructions: m.strInstructions || '',
            area: m.strArea || 'Global Recipe',
          }))
        );
      }
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const askAiChef = (dishName) => {
    const prompt =
      lang === 'en'
        ? `Give me an easy step-by-step recipe for "${dishName}" with Sri Lankan household ingredients.`
        : `"${dishName}" සිංහලෙන් පහසුවෙන් ගෙදරදීම හදාගන්නා හැටි (අවශ්‍ය ද්‍රව්‍ය සහ පියවර) කියලා දෙන්න.`;
    openAiWithPrompt(prompt);
  };

  const slFiltered = SL_RECIPES.filter((r) => r.kind === cat);

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-surface border border-border p-4 space-y-3 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-extrabold text-text flex items-center gap-2">
            <UtensilsCrossed className="w-5 h-5 text-accent" />
            <span>{lang === 'si' ? 'ඉවුම් පිහුම් & බීම වට්ටෝරු' : 'Mega Cooking & Drinks Hub'}</span>
          </h3>
          <button
            onClick={() => askAiChef(query || 'Sri Lankan dinner')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-teal-600 to-sky-600 text-white text-xs font-extrabold"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Chef</span>
          </button>
        </div>

        <div className="flex gap-1.5">
          {[
            { id: 'food', label: '🍛 Food' },
            { id: 'dessert', label: '🍰 Desserts' },
            { id: 'drink', label: '🥤 Drinks' },
          ].map((b) => (
            <button
              key={b.id}
              onClick={() => {
                setCat(b.id);
                setResults([]);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                cat === b.id ? 'bg-primary text-primary-fg border-primary' : 'bg-surface-elevated text-muted border-border'
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>

        <form onSubmit={searchRecipes} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={cat === 'drink' ? 'Search drinks (e.g. mango, mojito)...' : 'Search 1000+ recipes (e.g. curry, cake)...'}
              className="w-full bg-surface-elevated border border-border rounded-xl pl-9 pr-3 py-2 text-xs text-text placeholder:text-muted focus:outline-none focus:border-primary"
            />
          </div>
          <button type="submit" className="px-4 py-2 rounded-xl bg-primary text-primary-fg text-xs font-extrabold shrink-0">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Search'}
          </button>
        </form>
      </div>

      {/* Sri Lankan Curated Section */}
      <div className="space-y-2">
        <h4 className="text-xs font-extrabold text-muted uppercase tracking-wider px-1">
          {lang === 'si' ? 'ශ්‍රී ලාංකික විශේෂ වට්ටෝරු' : 'Sri Lankan Classics'}
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {slFiltered.map((r) => (
            <div key={r.id} className="rounded-3xl bg-surface border border-border p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h5 className="text-sm font-extrabold text-text">{pickText(r.name, lang)}</h5>
                  <p className="text-xs text-muted mt-1 leading-relaxed">{pickText(r.desc, lang)}</p>
                </div>
              </div>
              <button
                onClick={() => askAiChef(pickText(r.name, 'en'))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-primary/10 text-primary text-xs font-bold hover:bg-primary/20"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{lang === 'si' ? 'AI Chef ගෙන් සම්පූර්ණ විදිහ අහන්න' : 'Ask AI Chef (Step-by-step)'}</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Live API Results (TheMealDB / TheCocktailDB) */}
      {results.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {results.map((m) => (
            <button
              key={m.id}
              onClick={() => setActiveMeal(m)}
              className="text-left rounded-3xl bg-surface border border-border overflow-hidden hover:border-primary/40 transition-all"
            >
              {m.thumb && <img src={m.thumb} alt={m.title} className="w-full h-36 object-cover" />}
              <div className="p-3 space-y-0.5">
                <div className="text-[10px] font-bold text-primary">{m.area}</div>
                <div className="text-xs font-extrabold text-text truncate">{m.title}</div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Recipe Detail Modal */}
      {activeMeal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface border border-border rounded-3xl max-w-lg w-full max-h-[85vh] overflow-y-auto p-5 space-y-3 shadow-2xl">
            <div className="flex items-start justify-between gap-2">
              <h4 className="text-base font-extrabold text-text">{activeMeal.title}</h4>
              <button onClick={() => setActiveMeal(null)} className="p-1.5 rounded-xl bg-surface-elevated border border-border">
                <X className="w-4 h-4" />
              </button>
            </div>
            {activeMeal.thumb && <img src={activeMeal.thumb} alt={activeMeal.title} className="w-full h-48 object-cover rounded-2xl" />}
            <p className="text-xs text-text/90 whitespace-pre-line leading-relaxed">{activeMeal.instructions}</p>
            <button
              onClick={() => {
                const name = activeMeal.title;
                setActiveMeal(null);
                askAiChef(name);
              }}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-teal-600 to-sky-600 text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" />
              <span>{lang === 'si' ? 'AI Chef ගෙන් සිංහලෙන් අහන්න' : 'Explain in My Language (AI Chef)'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
