// src/data/dietPlanRecipes.js
// Scientifically formulated diet plans & goal-matched recipes using Atwater formula:
//   kcal = (Protein_g * 4) + (Carbs_g * 4) + (Fat_g * 9)

import { HF_MEAL_IMAGE_BASE } from '../utils/mealImageCache';

const hfImg = (file) => `${HF_MEAL_IMAGE_BASE}/${file}`;

export function atwaterKcal(p, c, f) {
  return Math.round(p * 4 + c * 4 + f * 9);
}

/**
 * Compute balanced P/C/F macros & exact Atwater calories from user's target range & diet preference
 */
export function computeCustomMacros(caloriesRange, dietPref) {
  const nums = String(caloriesRange || '')
    .match(/\d+/g)
    ?.map(Number) || [1800, 2000];
  const avgKcal = nums.length >= 2 ? Math.round((nums[0] + nums[1]) / 2) : nums[0] || 1800;

  // Macro calorie ratios [proteinPct, carbsPct, fatPct]
  const ratios = {
    Keto: [0.24, 0.06, 0.70],
    'High Protein': [0.30, 0.44, 0.26],
    Vegan: [0.20, 0.54, 0.26],
    Vegetarian: [0.21, 0.51, 0.28],
    'Diabetic Friendly': [0.24, 0.44, 0.32],
    Mediterranean: [0.20, 0.46, 0.34],
  };

  const [pPct, cPct, fPct] = ratios[dietPref] || ratios.Vegetarian;
  const p = Math.round((avgKcal * pPct) / 4);
  const c = Math.round((avgKcal * cPct) / 4);
  const f = Math.round((avgKcal * fPct) / 9);
  const computedKcal = atwaterKcal(p, c, f);

  return {
    protein: `${p}g`,
    carbs: `${c}g`,
    fat: `${f}g`,
    computedKcal,
    formula: `${p}×4 + ${c}×4 + ${f}×9`,
  };
}

export const PREBUILT_DIET_PLANS = [
  {
    id: 'plan-weight-loss',
    name: 'Weight Loss Plan',
    tagline: 'Calorie deficit with high dietary fiber & lean plant protein',
    calories: '1200 – 1500 kcal/day',
    goal: 'Weight Loss',
    diet: 'Vegetarian',
    protein: '85g',
    carbs: '155g',
    fat: '42g',
    computedKcal: atwaterKcal(85, 155, 42), // 1338 kcal
    badge: 'Most Popular',
    color: '#15803d',
    recommendedFoods: ['Quinoa Salads', 'Moong Dal Pesarattu', 'Steamed Idli', 'Oats & Rava Upma', 'Palak Paneer'],
    avoidFoods: ['Refined Flour', 'Sugary Drinks', 'Deep Fried Snacks'],
  },
  {
    id: 'plan-muscle-gain',
    name: 'Gym Muscle & Power Plan',
    tagline: 'High-protein surplus to fuel hypertrophy & athletic recovery',
    calories: '2200 – 2600 kcal/day',
    goal: 'Muscle Gain',
    diet: 'High Protein',
    protein: '155g',
    carbs: '275g',
    fat: '72g',
    computedKcal: atwaterKcal(155, 275, 72), // 2368 kcal
    badge: 'Athletic Focus',
    color: '#7c3aed',
    recommendedFoods: ['Chicken Masala', 'Egg Roast & Bhurji', 'Paneer Tikka', 'Rajma Chawal', 'Dal Makhani'],
    avoidFoods: ['Trans Fats', 'Excessive Sodium', 'Empty Calorie Sweets'],
  },
  {
    id: 'plan-keto',
    name: 'Ketogenic Clean Burn Plan',
    tagline: 'Very low net-carb & healthy fats to induce metabolic ketosis',
    calories: '1600 – 1900 kcal/day',
    goal: 'Fat Loss & Energy',
    diet: 'Keto',
    protein: '94g',
    carbs: '25g',
    fat: '132g',
    computedKcal: atwaterKcal(94, 25, 132), // 1664 kcal
    badge: 'Low Carb',
    color: '#ea580c',
    recommendedFoods: ['Palak Paneer', 'Egg Bhurji', 'Paneer Makhani', 'Eggplant Roast', 'Fish Curry'],
    avoidFoods: ['White Rice & Wheat', 'Potatoes & Root Veg', 'Sugar & Sweet Fruits'],
  },
  {
    id: 'plan-balanced-veg',
    name: 'Pure Vegetarian Balanced Plan',
    tagline: 'Nutrient-dense plant-based whole foods for lifelong wellness',
    calories: '1800 – 2000 kcal/day',
    goal: 'Balanced Health',
    diet: 'Vegetarian',
    protein: '85g',
    carbs: '240g',
    fat: '64g',
    computedKcal: atwaterKcal(85, 240, 64), // 1876 kcal
    badge: 'Plant-Powered',
    color: '#16a34a',
    recommendedFoods: ['Sambar Rice', 'Toor & Chana Dal', 'Pesarattu', 'Whole Wheat Chapati', 'Curd & Nuts'],
    avoidFoods: ['Ultra-Processed Foods', 'Artificial Preservatives'],
  },
  {
    id: 'plan-diabetic',
    name: 'Diabetic & Low-GI Plan',
    tagline: 'Low glycemic index complex grains for steady blood sugar control',
    calories: '1400 – 1650 kcal/day',
    goal: 'Blood Sugar Control',
    diet: 'Diabetic Friendly',
    protein: '90g',
    carbs: '165g',
    fat: '54g',
    computedKcal: atwaterKcal(90, 165, 54), // 1506 kcal
    badge: 'Metabolic Care',
    color: '#0284c7',
    recommendedFoods: ['Ragi Sangati', 'Whole Moong Pesarattu', 'Palak Paneer', 'Kanda Poha', 'Lentil Soups'],
    avoidFoods: ['White Sugar', 'Sweetened Drinks', 'Bakery Goods'],
  },
  {
    id: 'plan-mediterranean',
    name: 'Mediterranean Heart Health',
    tagline: 'Monounsaturated fats, legumes, and antioxidants for longevity',
    calories: '1900 – 2100 kcal/day',
    goal: 'Heart Health',
    diet: 'Mediterranean',
    protein: '96g',
    carbs: '225g',
    fat: '78g',
    computedKcal: atwaterKcal(96, 225, 78), // 1986 kcal
    badge: 'Heart Healthy',
    color: '#0d9488',
    recommendedFoods: ['Quinoa Bowls', 'Coastal Fish Curry', 'Sambar Lentils', 'Olive Oil & Tomatoes', 'Walnuts'],
    avoidFoods: ['Processed Meats', 'Refined Oils', 'Excess Salt'],
  },
];

function makeRecipe(cfg) {
  const calories = atwaterKcal(cfg.p, cfg.c, cfg.f);
  return {
    ...cfg,
    p: cfg.p,
    c: cfg.c,
    f: cfg.f,
    calories,
    protein: `${cfg.p}g`,
    carbs: `${cfg.c}g`,
    fat: `${cfg.f}g`,
    formula: `${cfg.p}×4 + ${cfg.c}×4 + ${cfg.f}×9`,
  };
}

export const DIET_RECIPES_CATALOG = [
  makeRecipe({
    id: 'diet-quinoa-bowl',
    title: 'Mediterranean Quinoa Salad Bowl',
    subtitle: 'Tri-color quinoa tossed with crisp cucumber, cherry tomatoes, chickpeas & lemon-olive dressing',
    p: 15,
    c: 48,
    f: 11,
    time: 20,
    dietType: 'veg',
    isVegan: true,
    mealType: 'Lunch',
    image: '/images/diet_salad.jpg',
    goals: ['Weight Loss', 'Heart Health', 'Cardiovascular Health', 'Balanced Health', 'Blood Sugar Control'],
    plans: ['plan-weight-loss', 'plan-balanced-veg', 'plan-diabetic', 'plan-mediterranean'],
    tags: ['High Fiber', 'Low GI', 'Weight Loss'],
    ingredients: [
      { name: 'Cooked Quinoa', amount: '1 cup' },
      { name: 'Boiled Chickpeas', amount: '1/2 cup' },
      { name: 'Cucumber & Cherry Tomatoes', amount: '1 cup diced' },
      { name: 'Extra Virgin Olive Oil & Lemon', amount: '1 tbsp oil, 1 tbsp juice' },
      { name: 'Fresh Mint & Parsley', amount: '2 tbsp chopped' },
    ],
    instructions: [
      'Rinse quinoa thoroughly and simmer in 2 cups water for 14 minutes until fluffy; let cool slightly.',
      'Combine boiled chickpeas, diced cucumber, halved cherry tomatoes, and chopped herbs in a wide bowl.',
      'Whisk extra virgin olive oil, fresh lemon juice, crushed garlic, and black pepper into a light vinaigrette.',
      'Toss quinoa and vegetables gently with dressing and serve fresh.',
    ],
  }),
  makeRecipe({
    id: 'diet-pesarattu',
    title: 'High-Fiber Moong Dal Pesarattu',
    subtitle: 'Protein-rich whole green gram dosa with fresh ginger & light mint-coconut chutney',
    p: 18,
    c: 44,
    f: 8,
    time: 20,
    dietType: 'veg',
    isVegan: true,
    mealType: 'Breakfast',
    image: hfImg('pesarattu.jpg'),
    goals: ['Weight Loss', 'Blood Sugar Control', 'Balanced Health', 'Athletic Endurance'],
    plans: ['plan-weight-loss', 'plan-balanced-veg', 'plan-diabetic'],
    tags: ['Low GI', 'Plant Protein', 'Weight Loss'],
    ingredients: [
      { name: 'Whole Green Moong Dal (soaked 6 hrs)', amount: '1 cup' },
      { name: 'Fresh Ginger & Green Chilies', amount: '1.5 inch, 2 chilies' },
      { name: 'Cumin Seeds & Finely Chopped Onion', amount: '1 tsp, 1/3 cup' },
      { name: 'Cold-Pressed Sesame Oil', amount: '1 tsp' },
    ],
    instructions: [
      'Grind drained soaked whole green moong dal with ginger, green chilies, cumin seeds, and salt into a smooth batter.',
      'Heat a non-stick or cast-iron tawa on medium heat and spread a thin crepe in circular motion.',
      'Scatter chopped onions and coriander on top, brush lightly with 1/2 tsp sesame oil, and roast until crisp.',
      'Serve hot with low-oil ginger or mint chutney.',
    ],
  }),
  makeRecipe({
    id: 'diet-ragi-sangati',
    title: 'Ragi Sangati & Lentil Power Bowl',
    subtitle: 'Slow-digesting finger millet balls paired with low-oil sambar for steady blood glucose',
    p: 16,
    c: 58,
    f: 6,
    time: 25,
    dietType: 'veg',
    isVegan: true,
    mealType: 'Lunch',
    image: hfImg('ragi_sankati.jpg'),
    goals: ['Blood Sugar Control', 'Weight Loss', 'Balanced Health', 'Heart Health', 'Athletic Endurance'],
    plans: ['plan-diabetic', 'plan-balanced-veg', 'plan-weight-loss'],
    tags: ['Diabetic Safe', 'High Calcium', 'Low Fat'],
    ingredients: [
      { name: 'Ragi Flour (Finger Millet)', amount: '3/4 cup' },
      { name: 'Brown / Hand-Pounded Rice', amount: '1/3 cup' },
      { name: 'Toor Dal Vegetable Sambar', amount: '1 cup' },
      { name: 'Ghee or Sesame Oil (optional)', amount: '1/2 tsp' },
    ],
    instructions: [
      'Cook brown rice in 3.5 cups salted water until very soft with starchy liquid remaining.',
      'Sprinkle ragi flour evenly on top, steam covered for 3 minutes, and whisk smoothly until zero lumps remain.',
      'Roll into smooth warm millet balls with wet hands and serve alongside fiber-rich vegetable sambar.',
    ],
  }),
  makeRecipe({
    id: 'diet-paneer-protein',
    title: 'Paneer Makhani High-Protein Bowl',
    subtitle: '200g seared cottage cheese cubes in light roasted-tomato & cashew protein sauce',
    p: 32,
    c: 18,
    f: 24,
    time: 25,
    dietType: 'veg',
    isVegan: false,
    mealType: 'Dinner',
    image: hfImg('paneer_curry.jpg'),
    goals: ['Muscle Gain', 'Fat Loss & Energy', 'Balanced Health'],
    plans: ['plan-muscle-gain', 'plan-keto', 'plan-balanced-veg'],
    tags: ['32g Protein', 'Muscle Gain', 'Vegetarian'],
    ingredients: [
      { name: 'Fresh / Low-Fat Paneer Cubes', amount: '200g' },
      { name: 'Ripe Tomatoes & Soaked Cashews', amount: '3 tomatoes, 8 cashews' },
      { name: 'Ginger-Garlic Paste & Kasuri Methi', amount: '1 tbsp, 1 tsp' },
      { name: 'Butter / Ghee', amount: '1 tbsp' },
    ],
    instructions: [
      'Lightly sear paneer cubes on a heated skillet until golden edges form; keep tender.',
      'Simmer chopped tomatoes, onions, cashews, and ginger-garlic for 8 minutes, then blend smooth.',
      'Cook puree with Kashmiri chili powder, garam masala, and butter for 4 minutes; fold in paneer and kasuri methi.',
    ],
  }),
  makeRecipe({
    id: 'diet-chicken-power',
    title: 'Spiced High-Protein Chicken Masala & Rice',
    subtitle: 'Lean chicken breast simmered in aromatic onion-tomato spices for post-workout recovery',
    p: 44,
    c: 42,
    f: 14,
    time: 30,
    dietType: 'non-veg',
    isVegan: false,
    mealType: 'Lunch',
    image: hfImg('chicken_curry.jpg'),
    goals: ['Muscle Gain', 'Athletic Endurance'],
    plans: ['plan-muscle-gain'],
    tags: ['44g Protein', 'Muscle Recovery', 'Post-Workout'],
    ingredients: [
      { name: 'Skinless Chicken Breast / Thighs', amount: '250g' },
      { name: 'Steamed Basmati / Brown Rice', amount: '1 cup cooked' },
      { name: 'Onion, Tomatoes & Ginger-Garlic', amount: '1 each, 1 tbsp' },
      { name: 'Turmeric, Coriander & Garam Masala', amount: '1 tsp each' },
    ],
    instructions: [
      'Marinate chicken pieces with turmeric, chili powder, ginger-garlic paste, and lemon juice for 15 minutes.',
      'Saute chopped onions golden in 1 tbsp oil, add tomato puree and spices until fragrant.',
      'Add chicken and 1/2 cup warm water; cover and simmer 16 minutes until tender and juicy; serve with steamed rice.',
    ],
  }),
  makeRecipe({
    id: 'diet-chicken-endurance',
    title: 'Lean Chicken & Aromatic Rice Endurance Bowl',
    subtitle: 'High-protein chicken paired with slow-release spiced rice for training glycogen recovery',
    p: 38,
    c: 54,
    f: 12,
    time: 35,
    dietType: 'non-veg',
    isVegan: false,
    mealType: 'Dinner',
    image: hfImg('chicken_biryani.jpg'),
    goals: ['Muscle Gain', 'Athletic Endurance'],
    plans: ['plan-muscle-gain'],
    tags: ['38g Protein', 'Endurance Fuel', 'High Energy'],
    ingredients: [
      { name: 'Skinless Chicken Cuts', amount: '220g' },
      { name: 'Aged Basmati Rice', amount: '1 cup cooked' },
      { name: 'Greek Yogurt / Curd Marinade', amount: '3 tbsp' },
      { name: 'Whole Spices, Mint & Coriander', amount: '2 tsp blend' },
    ],
    instructions: [
      'Marinate chicken in spiced yogurt, ginger-garlic, and chopped mint for 20 minutes.',
      'Parboil basmati rice to 80% doneness with bay leaf and cardamom.',
      'Layer spiced chicken and rice in a heavy pot, seal tightly, and steam on low heat for 18 minutes.',
    ],
  }),
  makeRecipe({
    id: 'diet-palak-paneer-keto',
    title: 'Keto Creamy Palak Paneer Skillet',
    subtitle: 'Iron-rich blanched spinach puree cooked with ghee and soft cottage cheese (9g carbs)',
    p: 24,
    c: 9,
    f: 28,
    time: 20,
    dietType: 'veg',
    isVegan: false,
    mealType: 'Dinner',
    image: hfImg('palak_paneer.jpg'),
    goals: ['Fat Loss & Energy', 'Blood Sugar Control', 'Weight Loss', 'Muscle Gain'],
    plans: ['plan-keto', 'plan-diabetic', 'plan-weight-loss'],
    tags: ['Keto', 'Low Carb', 'Iron Rich'],
    ingredients: [
      { name: 'Fresh Spinach Leaves (Palak)', amount: '250g' },
      { name: 'Full-Fat Paneer Cubes', amount: '180g' },
      { name: 'Pure Ghee & Heavy Cream', amount: '1.5 tbsp, 2 tbsp' },
      { name: 'Garlic Cloves, Cumin & Green Chilies', amount: '4 cloves, 1/2 tsp, 2 chilies' },
    ],
    instructions: [
      'Blanch spinach for 2 minutes, shock in cold water, and blend with green chilies into a vivid puree.',
      'Saute cumin and minced garlic in ghee, stir in spinach puree, and simmer 4 minutes.',
      'Fold in paneer cubes, cream, and garam masala; simmer 2 minutes and serve warm.',
    ],
  }),
  makeRecipe({
    id: 'diet-egg-roast-keto',
    title: 'Keto Spiced Egg Roast Skillet',
    subtitle: '4 pasture-raised boiled eggs caramelized in pepper-coconut onion masala (zero grains)',
    p: 28,
    c: 8,
    f: 26,
    time: 20,
    dietType: 'non-veg',
    isVegan: false,
    mealType: 'Breakfast',
    image: hfImg('egg_curry.jpg'),
    goals: ['Fat Loss & Energy', 'Muscle Gain', 'Blood Sugar Control', 'Athletic Endurance'],
    plans: ['plan-keto', 'plan-muscle-gain', 'plan-diabetic'],
    tags: ['Keto', 'Zero Grain', '28g Protein'],
    ingredients: [
      { name: 'Hard-Boiled Eggs', amount: '4 eggs' },
      { name: 'Virgin Coconut Oil', amount: '1.5 tbsp' },
      { name: 'Onion, Tomato, Curry Leaves & Black Pepper', amount: '1 medium, 1 small, 1 tsp pepper' },
    ],
    instructions: [
      'Saute thinly sliced onion and curry leaves in coconut oil until deep golden.',
      'Add chopped tomato, crushed black pepper, chili powder, and turmeric until oil separates.',
      'Score boiled eggs gently and toss in the masala for 4 minutes until richly coated.',
    ],
  }),
  makeRecipe({
    id: 'diet-fish-mediterranean',
    title: 'Heart-Healthy Coastal Fish Curry',
    subtitle: 'Omega-3 rich fish steaks poached in antioxidant-packed turmeric & tamarind broth',
    p: 32,
    c: 12,
    f: 16,
    time: 25,
    dietType: 'non-veg',
    isVegan: false,
    mealType: 'Dinner',
    image: hfImg('fish_curry.jpg'),
    goals: ['Heart Health', 'Cardiovascular Health', 'Fat Loss & Energy', 'Muscle Gain', 'Blood Sugar Control'],
    plans: ['plan-mediterranean', 'plan-keto', 'plan-muscle-gain'],
    tags: ['Omega-3', 'Heart Healthy', 'Low Carb'],
    ingredients: [
      { name: 'Fresh Fish Steaks', amount: '220g' },
      { name: 'Shallots, Garlic & Tomatoes', amount: '6 shallots, 4 cloves, 2 tomatoes' },
      { name: 'Tamarind Extract & Turmeric', amount: '1.5 tbsp, 1/2 tsp' },
      { name: 'Curry Leaves & Cold-Pressed Oil', amount: '1 sprig, 1 tbsp' },
    ],
    instructions: [
      'Saute shallots, garlic, curry leaves, and tomatoes in oil until soft.',
      'Add turmeric, coriander, chili powder, tamarind extract, and 1 cup water; bring to a rolling simmer.',
      'Slide fish steaks in carefully and poach covered on low heat for 10 minutes without breaking.',
    ],
  }),
  makeRecipe({
    id: 'diet-brinjal-keto',
    title: 'Low-Carb Roasted Brinjal Gutti Masala',
    subtitle: 'Tender roasted baby eggplants glazed in sesame, peanut & herb spice paste',
    p: 10,
    c: 14,
    f: 18,
    time: 25,
    dietType: 'veg',
    isVegan: true,
    mealType: 'Lunch',
    image: hfImg('brinjal_curry.jpg'),
    goals: ['Fat Loss & Energy', 'Weight Loss', 'Blood Sugar Control', 'Heart Health'],
    plans: ['plan-keto', 'plan-weight-loss', 'plan-diabetic', 'plan-mediterranean'],
    tags: ['Low Carb', 'Vegan Keto', 'Antioxidant'],
    ingredients: [
      { name: 'Baby Purple Eggplants', amount: '250g (slit crosswise)' },
      { name: 'Roasted Sesame & Peanuts', amount: '2 tbsp ground' },
      { name: 'Cold-Pressed Olive / Sesame Oil', amount: '1.5 tbsp' },
      { name: 'Coriander, Cumin & Garlic', amount: '1 tsp each' },
    ],
    instructions: [
      'Stuff slit baby eggplants with roasted peanut-sesame, cumin, and garlic spice paste.',
      'Sear gently in olive or sesame oil in a wide covered skillet on low heat.',
      'Turn carefully every 5 minutes until fork-tender and lightly blistered.',
    ],
  }),
  makeRecipe({
    id: 'diet-rajma-power',
    title: 'Protein-Packed Rajma Chawal Bowl',
    subtitle: 'Plant-based kidney beans paired with basmati rice for complete amino acid profile',
    p: 22,
    c: 68,
    f: 11,
    time: 30,
    dietType: 'veg',
    isVegan: true,
    mealType: 'Lunch',
    image: hfImg('rajma_chawal.jpg'),
    goals: ['Muscle Gain', 'Balanced Health', 'Heart Health', 'Athletic Endurance'],
    plans: ['plan-muscle-gain', 'plan-balanced-veg', 'plan-mediterranean'],
    tags: ['Complete Protein', 'High Fiber', 'Plant-Powered'],
    ingredients: [
      { name: 'Boiled Red Kidney Beans (Rajma)', amount: '1.5 cups' },
      { name: 'Cooked Basmati Rice', amount: '1 cup' },
      { name: 'Onion, Tomato Puree & Ginger-Garlic', amount: '1 onion, 2 tomatoes, 1 tbsp' },
      { name: 'Cumin, Coriander & Kasuri Methi', amount: '1 tsp each' },
    ],
    instructions: [
      'Saute grated onion and ginger-garlic until browned, then cook tomato puree and spices.',
      'Simmer boiled rajma in the gravy for 15 minutes until thick and creamy.',
      'Serve alongside steamed basmati rice and fresh mint chutney.',
    ],
  }),
  makeRecipe({
    id: 'diet-dal-makhani-protein',
    title: 'Slow-Simmered Black Lentil Protein Dal',
    subtitle: 'Whole urad lentils and red beans packed with plant protein and potassium',
    p: 24,
    c: 48,
    f: 12,
    time: 35,
    dietType: 'veg',
    isVegan: false,
    mealType: 'Dinner',
    image: hfImg('dal_makhani.jpg'),
    goals: ['Muscle Gain', 'Balanced Health', 'Athletic Endurance'],
    plans: ['plan-muscle-gain', 'plan-balanced-veg'],
    tags: ['24g Plant Protein', 'Potassium Rich', 'Hearty'],
    ingredients: [
      { name: 'Whole Black Urad Dal & Rajma', amount: '1 cup soaked & boiled' },
      { name: 'Fresh Tomato Puree & Ginger', amount: '1 cup, 1 tbsp' },
      { name: 'Low-Fat Milk / Cultured Butter', amount: '2 tbsp, 1 tsp' },
    ],
    instructions: [
      'Simmer pressure-cooked black urad lentils with crushed ginger and fresh tomato puree.',
      'Mash slightly for creamy texture without heavy cream overload.',
      'Finish with kasuri methi, cumin, and 1 tsp butter or olive oil.',
    ],
  }),
  makeRecipe({
    id: 'diet-idli-steamed',
    title: 'Light Steamed Idli & Sambar',
    subtitle: 'Zero-oil probiotic fermented rice-lentil cakes with vegetable lentil broth',
    p: 13,
    c: 52,
    f: 3,
    time: 20,
    dietType: 'veg',
    isVegan: true,
    mealType: 'Breakfast',
    image: hfImg('idli_vada.jpg'),
    goals: ['Weight Loss', 'Balanced Health', 'Blood Sugar Control', 'Heart Health'],
    plans: ['plan-weight-loss', 'plan-balanced-veg', 'plan-diabetic'],
    tags: ['Steamed Zero Oil', 'Probiotic', 'Gut Friendly'],
    ingredients: [
      { name: 'Fermented Idli Batter', amount: '1.5 cups (3 idlis)' },
      { name: 'Mixed Vegetable Sambar', amount: '1 bowl' },
      { name: 'Fresh Coriander & Curry Leaves', amount: 'For garnish' },
    ],
    instructions: [
      'Pour fermented idli batter into lightly greased steamer molds without stirring.',
      'Steam over boiling water for 10 to 12 minutes until soft and spongy.',
      'Unmold cleanly and serve warm with hot vegetable sambar.',
    ],
  }),
  makeRecipe({
    id: 'diet-dal-khichdi',
    title: 'Balanced Moong Dal & Carrot Bowl',
    subtitle: 'Soothing split moong lentils with steamed rice & coconut-tempered carrot poriyal',
    p: 16,
    c: 64,
    f: 9,
    time: 25,
    dietType: 'veg',
    isVegan: true,
    mealType: 'Dinner',
    image: hfImg('rice_dal_carrot.jpg'),
    goals: ['Weight Loss', 'Balanced Health', 'Blood Sugar Control', 'Heart Health', 'Cardiovascular Health'],
    plans: ['plan-weight-loss', 'plan-balanced-veg', 'plan-diabetic', 'plan-mediterranean'],
    tags: ['Easy Digest', 'Balanced', 'Low Salt'],
    ingredients: [
      { name: 'Yellow Moong Dal & Rice', amount: '1/2 cup dal, 1/2 cup rice' },
      { name: 'Steamed Diced Carrots & Coconut', amount: '1 cup, 1 tbsp' },
      { name: 'Cumin, Turmeric & Ghee/Sesame Oil', amount: '1/2 tsp, 1/4 tsp, 1 tsp' },
    ],
    instructions: [
      'Pressure cook moong dal and rice with turmeric and water until soft and light.',
      'Steam diced carrots and toss with mustard seeds, curry leaves, and fresh coconut.',
      'Plate warm with a 1 tsp drizzle of ghee or sesame oil.',
    ],
  }),
  makeRecipe({
    id: 'diet-kanda-poha',
    title: 'Light Lemon Kanda Poha & Peanuts',
    subtitle: 'Flattened rice rich in iron and complex carbs with crunchy roasted peanuts',
    p: 9,
    c: 46,
    f: 9,
    time: 15,
    dietType: 'veg',
    isVegan: true,
    mealType: 'Breakfast',
    image: hfImg('poha.jpg'),
    goals: ['Weight Loss', 'Balanced Health', 'Heart Health', 'Athletic Endurance'],
    plans: ['plan-weight-loss', 'plan-balanced-veg', 'plan-mediterranean'],
    tags: ['Quick 15m', 'Iron Rich', 'Light Breakfast'],
    ingredients: [
      { name: 'Thick Poha (Flattened Rice)', amount: '1.5 cups' },
      { name: 'Roasted Peanuts & Onion', amount: '2 tbsp, 1 medium' },
      { name: 'Turmeric, Mustard Seeds, Curry Leaves & Lemon', amount: '1/2 tsp each, 1 tbsp juice' },
    ],
    instructions: [
      'Rinse poha briefly in a colander, toss with turmeric and salt, and let soften 5 minutes.',
      'Temper mustard seeds, green chili, curry leaves, and onions in 1 tsp oil; fold in poha for 2 minutes.',
      'Finish with roasted peanuts, coriander, and fresh lemon juice.',
    ],
  }),
  makeRecipe({
    id: 'diet-veg-upma',
    title: 'Vegetable Fiber-Rich Upma',
    subtitle: 'Warm semolina tempered with green peas, carrots, mustard seeds & ginger',
    p: 11,
    c: 45,
    f: 8,
    time: 18,
    dietType: 'veg',
    isVegan: true,
    mealType: 'Breakfast',
    image: hfImg('upma.jpg'),
    goals: ['Weight Loss', 'Blood Sugar Control', 'Heart Health', 'Balanced Health'],
    plans: ['plan-weight-loss', 'plan-diabetic', 'plan-mediterranean', 'plan-balanced-veg'],
    tags: ['High Fiber', 'Low Calorie', 'Quick Prep'],
    ingredients: [
      { name: 'Roasted Coarse Semolina (Bansi Rava)', amount: '3/4 cup' },
      { name: 'Diced Carrots, Green Peas & Beans', amount: '1 cup mixed' },
      { name: 'Mustard Seeds, Ginger & Curry Leaves', amount: '1/2 tsp, 1 tsp, 1 sprig' },
    ],
    instructions: [
      'Saute mustard seeds, chana dal, ginger, and curry leaves in 1 tsp oil, then cook diced vegetables 4 minutes.',
      'Pour 2 cups boiling water, slowly rain in roasted semolina while stirring to prevent lumps.',
      'Cover on low heat for 3 minutes until fluffy and finish with lemon juice.',
    ],
  }),
  makeRecipe({
    id: 'diet-sambar-lentil-bowl',
    title: 'Low-Sodium Vegetable Sambar Lentil Rice',
    subtitle: 'Antioxidant drumsticks, carrots & toor dal simmered with heart-healthy spices',
    p: 17,
    c: 58,
    f: 7,
    time: 25,
    dietType: 'veg',
    isVegan: true,
    mealType: 'Lunch',
    image: hfImg('sambar_rice.jpg'),
    goals: ['Heart Health', 'Cardiovascular Health', 'Balanced Health', 'Blood Sugar Control'],
    plans: ['plan-mediterranean', 'plan-balanced-veg', 'plan-diabetic'],
    tags: ['Low Sodium', 'Plant Protein', 'Heart Healthy'],
    ingredients: [
      { name: 'Cooked Toor Dal & Hand-Pounded Rice', amount: '1 cup dal, 1/2 cup rice' },
      { name: 'Drumsticks, Carrots & Tomatoes', amount: '1.5 cups chopped' },
      { name: 'Fresh Sambar Masala & Tamarind', amount: '1 tbsp, 1 tbsp' },
    ],
    instructions: [
      'Simmer mixed vegetables with tamarind broth and freshly ground sambar spice until tender.',
      'Whisk cooked toor dal smooth, combine with vegetables, and simmer 6 minutes.',
      'Finish with minimal-oil mustard, garlic, and curry leaf tadka.',
    ],
  }),
  makeRecipe({
    id: 'diet-tomato-antioxidant-rice',
    title: 'Lycopene Herb Tomato Rice Bowl',
    subtitle: 'Vine-ripened tomato puree slow-cooked with mint, cloves & heart-healthy spices',
    p: 10,
    c: 56,
    f: 10,
    time: 25,
    dietType: 'veg',
    isVegan: true,
    mealType: 'Dinner',
    image: hfImg('tomato_rice.jpg'),
    goals: ['Heart Health', 'Cardiovascular Health', 'Balanced Health', 'Athletic Endurance'],
    plans: ['plan-mediterranean', 'plan-balanced-veg'],
    tags: ['Lycopene Rich', 'Anti-Inflammatory', 'Vegan'],
    ingredients: [
      { name: 'Ripe Vine Tomatoes', amount: '3 large pureed' },
      { name: 'Steamed Aged Rice', amount: '1.2 cups' },
      { name: 'Fresh Mint, Cinnamon & Olive Oil', amount: '2 tbsp, 1 stick, 1 tbsp' },
    ],
    instructions: [
      'Temper whole cinnamon, cloves, and fennel in olive oil; saute chopped onions and garlic.',
      'Cook tomato puree and mint leaves down until thick and rich.',
      'Fold in fluffed steamed rice gently and serve warm with cucumber raita or salad.',
    ],
  }),
  makeRecipe({
    id: 'diet-chapati-lentil',
    title: 'Whole-Wheat Phulka & Spiced Lentils',
    subtitle: 'Stone-ground whole wheat flatbreads paired with high-fiber roasted vegetable curry',
    p: 15,
    c: 52,
    f: 8,
    time: 25,
    dietType: 'veg',
    isVegan: true,
    mealType: 'Dinner',
    image: hfImg('chapati.jpg'),
    goals: ['Balanced Health', 'Blood Sugar Control', 'Athletic Endurance', 'Weight Loss'],
    plans: ['plan-balanced-veg', 'plan-diabetic', 'plan-weight-loss'],
    tags: ['Whole Grain', 'Zero Oil Phulka', 'Sustained Energy'],
    ingredients: [
      { name: 'Whole Wheat Atta', amount: '2 phulkas (70g)' },
      { name: 'High-Fiber Lentil or Sabzi Side', amount: '1 cup' },
      { name: 'Fresh Coriander & Cumin', amount: '1 tbsp' },
    ],
    instructions: [
      'Knead whole wheat flour with warm water and rest 15 minutes for soft phulkas.',
      'Roll thin discs and roast dry on a hot tawa until puffed cleanly with zero excess oil.',
      'Serve hot alongside protein-rich lentil curry or stir-fried vegetables.',
    ],
  }),
  makeRecipe({
    id: 'diet-crispy-dosa',
    title: 'Fermented Whole Lentil Masala Dosa',
    subtitle: 'Gut-friendly fermented rice-lentil crepe packed with light potato-turmeric filling',
    p: 12,
    c: 54,
    f: 9,
    time: 20,
    dietType: 'veg',
    isVegan: true,
    mealType: 'Breakfast',
    image: hfImg('dosa.jpg'),
    goals: ['Balanced Health', 'Athletic Endurance', 'Heart Health'],
    plans: ['plan-balanced-veg', 'plan-mediterranean'],
    tags: ['Probiotic', 'Endurance Carbs', 'Vegetarian'],
    ingredients: [
      { name: 'Fermented Dosa Batter', amount: '1.5 cups' },
      { name: 'Light Turmeric Potato-Onion Filling', amount: '1/2 cup' },
      { name: 'Fresh Sambar & Coriander Chutney', amount: '1/2 cup' },
    ],
    instructions: [
      'Spread fermented batter thinly on a hot skillet brushed with minimal oil.',
      'Place seasoned turmeric potato-onion mash in the center once golden and crisp.',
      'Fold into a crisp crepe and serve alongside warm lentil sambar.',
    ],
  }),
];

/**
 * Deterministic goal- and diet-preference matcher (zero randomness).
 * Prioritizes:
 * 1) Strict dietary compliance (Veg / Vegan / Keto / Diabetic Friendly)
 * 2) Exact active diet goal match (Weight Loss, Muscle Gain, Heart Health, Blood Sugar Control, etc.)
 * 3) Plan alignment & optimal macro balance for that goal
 */
export function getGoalMatchedRecipes(plan, mealFilter = 'All') {
  const goalStr = String(plan?.goal || 'Balanced Health').trim().toLowerCase();
  const dietStr = String(plan?.diet || 'Vegetarian').trim().toLowerCase();
  const planId = plan?.id || '';

  // Canonical goal aliases so Edit Goal ("Heart Health") & Prebuilt ("Cardiovascular Health") align smoothly
  const goalMatchFn = (rGoals) =>
    rGoals.some((g) => {
      const gl = g.toLowerCase();
      if (gl === goalStr) return true;
      if (
        (goalStr.includes('heart') || goalStr.includes('cardio')) &&
        (gl.includes('heart') || gl.includes('cardio'))
      ) {
        return true;
      }
      if (goalStr.includes('sugar') && gl.includes('sugar')) return true;
      if (goalStr.includes('weight') && gl.includes('weight')) return true;
      if (goalStr.includes('fat loss') && gl.includes('fat loss')) return true;
      if (goalStr.includes('muscle') && gl.includes('muscle')) return true;
      if (goalStr.includes('endurance') && gl.includes('endurance')) return true;
      if (goalStr.includes('balanced') && gl.includes('balanced')) return true;
      return false;
    });

  // Step 1: Strict dietary restriction filter
  const dietEligible = DIET_RECIPES_CATALOG.filter((r) => {
    if (dietStr.includes('vegan')) return r.isVegan;
    if (dietStr.includes('vegetarian') || dietStr === 'veg') return r.dietType === 'veg';
    if (dietStr.includes('keto')) return r.c <= 22 || r.tags.some((t) => t.toLowerCase().includes('keto') || t.toLowerCase().includes('low carb'));
    return true;
  });

  // Step 2: Score every eligible recipe deterministically against the user's goal + diet
  const scored = dietEligible
    .map((r) => {
      const isDirectGoal = goalMatchFn(r.goals);
      const isPlanMatch = r.plans.includes(planId);

      let score = 0;
      if (isDirectGoal) score += 100;
      if (isPlanMatch) score += 30;

      // Secondary macro tie-breaker aligned with goal (deterministic!)
      if (goalStr.includes('muscle')) score += r.p * 1.2;
      else if (goalStr.includes('fat loss') || dietStr.includes('keto')) score += Math.max(0, 45 - r.c);
      else if (goalStr.includes('weight')) score += Math.max(0, 500 - r.calories) * 0.08 + r.p * 0.4;
      else if (goalStr.includes('sugar')) score += Math.max(0, 65 - r.c) * 0.4 + r.p * 0.5;
      else if (goalStr.includes('heart') || goalStr.includes('cardio')) {
        if (r.tags.some((t) => /heart|omega|fiber|low sodium|lycopene/i.test(t))) score += 25;
      } else if (goalStr.includes('endurance')) {
        score += r.c * 0.3 + r.p * 0.6;
      }

      return { recipe: r, isDirectGoal, isPlanMatch, score };
    })
    // Only keep recipes that directly match the goal (or fallback to plan-matched if custom combination is rare)
    .sort((a, b) => b.score - a.score);

  const strictGoalMatched = scored.filter((item) => item.isDirectGoal);
  const rawPool = strictGoalMatched.length >= 2 ? strictGoalMatched : scored.slice(0, 8);
  const finalPool = rawPool.slice(0, 8).map((item) => ({
    ...item.recipe,
    goalMatchLabel: item.isDirectGoal
      ? `Fits ${plan?.goal || 'Your Goal'}`
      : `Fits ${plan?.diet || 'Your Diet'}`,
  }));

  if (mealFilter && mealFilter !== 'All') {
    return finalPool.filter((r) => r.mealType === mealFilter);
  }
  return finalPool;
}
