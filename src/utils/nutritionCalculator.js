// src/utils/nutritionCalculator.js
// Calculates transparent macronutrients & calories from dish components
// using the Atwater Energy Formula: kcal = (Protein * 4) + (Carbs * 4) + (Fat * 9)

const COMPONENT_MACROS = {
  // Breads & Breakfast Bases (per standard serving)
  "masala dosa": { p: 8, c: 54, f: 11, time: 25 },
  "rava dosa": { p: 7, c: 48, f: 11, time: 20 },
  "thatte idli": { p: 9, c: 46, f: 2, time: 20 },
  "rava idli": { p: 8, c: 42, f: 6, time: 20 },
  "ghee idli": { p: 7, c: 38, f: 8, time: 20 },
  "upma pesarattu": { p: 17, c: 62, f: 11, time: 25 },
  "pesarattu": { p: 15, c: 42, f: 6, time: 20 },
  "dosa": { p: 6, c: 40, f: 5, time: 20 },
  "idli": { p: 7, c: 38, f: 2, time: 20 },
  "vada": { p: 5, c: 14, f: 9, time: 15 },
  "rava pongal": { p: 10, c: 44, f: 11, time: 25 },
  "pongal": { p: 10, c: 44, f: 12, time: 25 },
  "tomato upma": { p: 6, c: 44, f: 8, time: 15 },
  "semiya upma": { p: 7, c: 45, f: 8, time: 15 },
  "suji upma": { p: 7, c: 43, f: 9, time: 15 },
  "upma": { p: 6, c: 42, f: 8, time: 15 },
  "uggani": { p: 6, c: 44, f: 9, time: 20 },
  "mirchi bajji": { p: 5, c: 22, f: 12, time: 20 },
  "bajji": { p: 5, c: 20, f: 12, time: 20 },
  "bedmi poori": { p: 9, c: 44, f: 16, time: 25 },
  "aloo puri": { p: 7, c: 46, f: 15, time: 25 },
  "poori": { p: 6, c: 42, f: 16, time: 20 },
  "bhature": { p: 6, c: 46, f: 16, time: 30 },
  "kulche": { p: 7, c: 46, f: 7, time: 20 },
  "paneer stuffed paratha": { p: 16, c: 48, f: 18, time: 20 },
  "paneer paratha": { p: 15, c: 46, f: 16, time: 20 },
  "gobi paratha": { p: 9, c: 50, f: 12, time: 20 },
  "aloo pyaz paratha": { p: 9, c: 50, f: 13, time: 20 },
  "aloo paratha": { p: 9, c: 50, f: 13, time: 25 },
  "laccha paratha": { p: 7, c: 46, f: 14, time: 20 },
  "paratha": { p: 7, c: 42, f: 11, time: 20 },
  "methi thepla": { p: 8, c: 44, f: 9, time: 20 },
  "kanda poha": { p: 6, c: 44, f: 8, time: 15 },
  "poha": { p: 5, c: 42, f: 7, time: 15 },
  "besan chilla": { p: 11, c: 32, f: 8, time: 15 },
  "moong dal chilla": { p: 13, c: 30, f: 7, time: 15 },
  "butter naan": { p: 7, c: 46, f: 9, time: 20 },
  "garlic naan": { p: 7, c: 46, f: 9, time: 20 },
  "tandoori roti": { p: 8, c: 44, f: 3, time: 15 },
  "butter roti": { p: 8, c: 44, f: 6, time: 15 },
  "chapati": { p: 8, c: 44, f: 4, time: 20 },
  "phulka": { p: 8, c: 42, f: 2, time: 15 },
  "roti": { p: 8, c: 44, f: 3, time: 15 },
  "naan": { p: 7, c: 46, f: 7, time: 20 },
  "toast": { p: 6, c: 30, f: 4, time: 10 },

  // Rice & Millet Mains (per standard serving)
  "chicken dum biryani": { p: 34, c: 68, f: 22, time: 45 },
  "chicken biryani": { p: 34, c: 68, f: 22, time: 45 },
  "mutton biryani": { p: 32, c: 66, f: 26, time: 55 },
  "brinjal biryani": { p: 11, c: 76, f: 15, time: 35 },
  "veg biryani": { p: 12, c: 78, f: 14, time: 35 },
  "matar pulav": { p: 9, c: 56, f: 9, time: 25 },
  "veg pulav": { p: 13, c: 82, f: 14, time: 30 },
  "pulav": { p: 11, c: 74, f: 12, time: 30 },
  "pulao": { p: 11, c: 74, f: 12, time: 30 },
  "bagara rice": { p: 6, c: 56, f: 9, time: 25 },
  "jeera rice": { p: 5, c: 52, f: 7, time: 20 },
  "sambar rice": { p: 14, c: 78, f: 11, time: 30 },
  "tomato rice": { p: 9, c: 68, f: 11, time: 25 },
  "lemon rice": { p: 8, c: 66, f: 12, time: 20 },
  "curd rice": { p: 10, c: 58, f: 9, time: 15 },
  "egg rice": { p: 17, c: 62, f: 15, time: 20 },
  "ragi rice": { p: 7, c: 52, f: 3, time: 25 },
  "pulagam": { p: 11, c: 62, f: 6, time: 25 },
  "bisi bele bath": { p: 15, c: 76, f: 14, time: 35 },
  "khichdi": { p: 13, c: 64, f: 8, time: 20 },
  "chawal": { p: 5, c: 54, f: 1, time: 20 },
  "full meals": { p: 19, c: 96, f: 15, time: 35 },
  "steamed basmati rice": { p: 5, c: 54, f: 1, time: 20 },
  "steamed rice": { p: 5, c: 54, f: 1, time: 20 },
  "rice": { p: 5, c: 54, f: 1, time: 20 },

  // Curries, Proteins & Sides
  "butter chicken": { p: 28, c: 12, f: 20, time: 35 },
  "chicken tikka masala": { p: 29, c: 11, f: 16, time: 35 },
  "chicken tikka": { p: 28, c: 6, f: 10, time: 30 },
  "tawa chicken": { p: 29, c: 5, f: 12, time: 25 },
  "chicken korma": { p: 26, c: 10, f: 19, time: 35 },
  "chicken curry": { p: 27, c: 8, f: 13, time: 35 },
  "chicken fry": { p: 29, c: 6, f: 16, time: 30 },
  "mutton rogan josh": { p: 27, c: 8, f: 20, time: 50 },
  "mutton curry": { p: 26, c: 7, f: 19, time: 50 },
  "fish curry": { p: 23, c: 6, f: 10, time: 30 },
  "fish fry": { p: 24, c: 5, f: 13, time: 25 },
  "egg bhurji": { p: 15, c: 5, f: 13, time: 15 },
  "egg curry": { p: 14, c: 8, f: 13, time: 25 },
  "paneer butter masala": { p: 16, c: 14, f: 22, time: 30 },
  "shahi paneer": { p: 16, c: 15, f: 22, time: 30 },
  "kadhai paneer": { p: 17, c: 11, f: 17, time: 25 },
  "matar paneer": { p: 16, c: 15, f: 15, time: 25 },
  "palak paneer": { p: 17, c: 10, f: 15, time: 25 },
  "paneer bhurji": { p: 16, c: 7, f: 15, time: 20 },
  "paneer curry": { p: 16, c: 12, f: 17, time: 25 },
  "mushroom curry": { p: 6, c: 10, f: 8, time: 25 },
  "dal makhani": { p: 13, c: 28, f: 14, time: 40 },
  "dal tadka": { p: 10, c: 24, f: 6, time: 20 },
  "dal fry": { p: 10, c: 24, f: 7, time: 20 },
  "tomato dal": { p: 9, c: 23, f: 5, time: 20 },
  "lauki chana dal": { p: 10, c: 22, f: 5, time: 25 },
  "rajma": { p: 16, c: 34, f: 6, time: 35 },
  "chole": { p: 13, c: 34, f: 7, time: 35 },
  "kadhi pakora": { p: 10, c: 26, f: 12, time: 30 },
  "kadhi": { p: 8, c: 18, f: 8, time: 25 },
  "dum aloo": { p: 6, c: 32, f: 14, time: 35 },
  "aloo gobi": { p: 5, c: 22, f: 6, time: 25 },
  "aloo fry": { p: 4, c: 24, f: 8, time: 20 },
  "aloo sabzi": { p: 4, c: 22, f: 6, time: 20 },
  "aloo methi": { p: 4, c: 20, f: 6, time: 20 },
  "bhindi masala": { p: 4, c: 14, f: 7, time: 20 },
  "lady finger fry": { p: 4, c: 14, f: 8, time: 20 },
  "bendakaya": { p: 4, c: 14, f: 8, time: 20 },
  "gutti vankaya": { p: 5, c: 14, f: 10, time: 30 },
  "brinjal curry": { p: 4, c: 12, f: 8, time: 25 },
  "baingan bharta": { p: 4, c: 14, f: 8, time: 25 },
  "cluster beans": { p: 5, c: 12, f: 5, time: 20 },
  "carrot poriyal": { p: 3, c: 12, f: 4, time: 15 },
  "vegetable curry": { p: 4, c: 16, f: 7, time: 25 },
  "veg curry": { p: 4, c: 16, f: 7, time: 25 },
  "mix veg": { p: 5, c: 16, f: 6, time: 20 },
  "tomato curry": { p: 3, c: 12, f: 5, time: 20 },
  "dal": { p: 9, c: 22, f: 4, time: 20 },
  "sambar": { p: 4, c: 14, f: 2, time: 20 },
  "rasam": { p: 1, c: 5, f: 1, time: 15 },
  "chutney": { p: 2, c: 6, f: 5, time: 10 },
  "curd": { p: 4, c: 6, f: 4, time: 5 },
  "yogurt": { p: 4, c: 6, f: 4, time: 5 },
  "raita": { p: 4, c: 7, f: 4, time: 5 },
  "pickle": { p: 0, c: 2, f: 2, time: 0 },
  "butter": { p: 0, c: 0, f: 7, time: 0 },
  "ghee": { p: 0, c: 0, f: 5, time: 0 },
  "peanuts": { p: 4, c: 3, f: 6, time: 0 },
  "cashews": { p: 2, c: 3, f: 5, time: 0 },
  "boondi": { p: 2, c: 8, f: 4, time: 0 },
  "pomegranate": { p: 1, c: 10, f: 0, time: 0 },
  "papad": { p: 2, c: 6, f: 3, time: 5 },
  "curry": { p: 5, c: 14, f: 7, time: 20 },
};

const SORTED_KEYS = Object.keys(COMPONENT_MACROS).sort((a, b) => b.length - a.length);

/**
 * Compute real calories & macros from recognized dish components using:
 *   kcal = (Protein_g * 4) + (Carbs_g * 4) + (Fat_g * 9)
 */
export function calculateDishNutrition(title, fallbackMeal = {}) {
  const raw = String(title || '').toLowerCase();
  // Remove diet prefixes and take primary dish before "(or)" if combined
  const primaryOnly = raw.split(/\s*\(or\)\s*/i)[0].replace(/^(non-veg|veg):\s*/i, '').trim();

  let remaining = ` ${primaryOnly.replace(/[,&+()/-]/g, ' ')} `;
  let protein = 0;
  let carbs = 0;
  let fat = 0;
  let maxTime = 0;
  const matchedComponents = [];

  for (const key of SORTED_KEYS) {
    const pattern = new RegExp(`\\b${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`);
    if (pattern.test(remaining)) {
      const m = COMPONENT_MACROS[key];
      protein += m.p;
      carbs += m.c;
      fat += m.f;
      if (m.time > maxTime) maxTime = m.time;
      matchedComponents.push({
        name: key.replace(/\b\w/g, ch => ch.toUpperCase()),
        protein: m.p,
        carbs: m.c,
        fat: m.f,
        kcal: m.p * 4 + m.c * 4 + m.f * 9,
      });
      // Blank matched phrase so shorter overlapping keys (e.g. "rice" after "biryani") aren't double-counted
      remaining = remaining.replace(pattern, '   ');
    }
  }

  // Fallback to base meal macros if an unrecognized dish name was passed
  if (matchedComponents.length === 0) {
    const p = parseInt(fallbackMeal.protein, 10) || 12;
    const c = parseInt(fallbackMeal.carbs, 10) || 58;
    const f = parseInt(fallbackMeal.fat, 10) || 12;
    const calories = p * 4 + c * 4 + f * 9;
    return {
      calories,
      protein: `${p}g`,
      carbs: `${c}g`,
      fat: `${f}g`,
      time: fallbackMeal.time || 25,
      formula: `${p}×4 + ${c}×4 + ${f}×9`,
      components: [],
    };
  }

  const calories = Math.round(protein * 4 + carbs * 4 + fat * 9);
  return {
    calories,
    protein: `${Math.round(protein)}g`,
    carbs: `${Math.round(carbs)}g`,
    fat: `${Math.round(fat)}g`,
    time: maxTime || fallbackMeal.time || 25,
    formula: `${Math.round(protein)}×4 + ${Math.round(carbs)}×4 + ${Math.round(fat)}×9`,
    components: matchedComponents,
  };
}
