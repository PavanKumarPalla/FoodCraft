// src/data/regionalRecipesExtra.js
// Detailed step-by-step preparation guides & exact ingredients for all
// North Indian & South Indian regional specialties synced with pavankumarpalla/FoodCraft

export const EXTRA_REGIONAL_RECIPES = {
  "chole-bhature": {
    id: "north-chole-bhature",
    title: "Chole Bhature with Pickled Onions",
    subtitle: "Punjabi Spiced Chickpea Curry with Golden Puffed Fermented Bhatura Bread",
    image: "https://huggingface.co/datasets/pavankumarpalla/FoodCraft-Meal-Planner/resolve/main/images/chole_bhature.jpg",
    mealType: "Lunch",
    cuisine: "North Indian",
    dietType: "veg",
    datasetStatus: "Added & Verified in pavankumarpalla/FoodCraft (title, ingredients, directions, NER)",
    ingredients: [
      { name: "Kabuli Chana (Chickpeas, soaked overnight)", amount: "1.5 cups" },
      { name: "Onions (chopped) & Tomato Puree", amount: "2 onions, 3 tomatoes" },
      { name: "Chole Masala, Amchur & Roasted Cumin", amount: "2 tbsp, 1 tsp, 1 tsp" },
      { name: "Ginger-Garlic Paste & Tea Bag (for color)", amount: "1 tbsp, 1 tea bag" },
      { name: "Maida Flour, Sooji & Curd (for Bhature)", amount: "2 cups, 2 tbsp, 1/4 cup" },
      { name: "Oil for deep frying & tempering", amount: "2 cups" }
    ],
    instructions: [
      "Pressure cook soaked chickpeas with salt, a tea bag (for dark rich color), and bay leaf for 5 whistles until tender; discard tea bag and reserve stock.",
      "Knead maida, sooji, fresh curd, baking powder, pinch of soda, sugar, salt, and warm water into a soft elastic dough; rest covered for 2 hours.",
      "Heat oil, saute onions until deep golden, add ginger-garlic paste, tomato puree, chole masala, chili powder, and amchur; cook until oil separates.",
      "Stir in cooked chickpeas and reserved stock, mash a few chickpeas for creamy body, and simmer 15 minutes.",
      "Roll rested bhature dough into ovals and deep-fry in smoking hot oil, gently pressing with a slotted spoon until puffed golden.",
      "Serve hot Chole garnished with ginger juliennes alongside fluffy Bhature and pickled onions."
    ]
  },
  "rajma-chawal": {
    id: "north-rajma-chawal",
    title: "Rajma Chawal with Mint Chutney",
    subtitle: "Slow-Simmered Kashmiri Red Kidney Bean Curry over Fragrant Basmati Rice",
    image: "https://huggingface.co/datasets/pavankumarpalla/FoodCraft-Meal-Planner/resolve/main/images/rajma_chawal.jpg",
    mealType: "Lunch",
    cuisine: "North Indian",
    dietType: "veg",
    datasetStatus: "Added & Verified in pavankumarpalla/FoodCraft (title, ingredients, directions, NER)",
    ingredients: [
      { name: "Red Kidney Beans (Rajma, soaked overnight)", amount: "1 cup" },
      { name: "Aged Basmati Rice (soaked 20 mins)", amount: "1.5 cups" },
      { name: "Grated Onions & Pureed Tomatoes", amount: "2 onions, 3 tomatoes" },
      { name: "Ginger-Garlic Paste, Black Cardamom, Bay Leaf", amount: "1 tbsp, 1 each" },
      { name: "Kashmiri Chili, Coriander, Garam Masala & Kasuri Methi", amount: "1 tsp each" },
      { name: "Pure Ghee & Butter", amount: "2 tbsp" }
    ],
    instructions: [
      "Pressure cook soaked rajma with fresh water, black cardamom, bay leaf, and salt for 6 whistles until creamy-soft.",
      "Heat ghee, crackle cumin seeds, and saute finely grated onions for 8 minutes until deep brown.",
      "Add ginger-garlic paste, tomato puree, chili, coriander, and turmeric; cook until oil separates.",
      "Pour in cooked rajma with its broth, lightly mash a ladleful against the pan edge, and simmer uncovered 18 minutes until velvety.",
      "Boil soaked basmati rice separately with a drop of ghee until fluffy and distinct.",
      "Finish Rajma with butter, garam masala, and crushed kasuri methi; serve hot over rice with mint chutney."
    ]
  },
  "dal-makhani": {
    id: "north-dal-makhani",
    title: "Dal Makhani with Jeera Rice & Naan",
    subtitle: "Velvety Slow-Cooked Whole Black Urad Lentils Enriched with Butter & Cream",
    image: "https://huggingface.co/datasets/pavankumarpalla/FoodCraft-Meal-Planner/resolve/main/images/dal_makhani.jpg",
    mealType: "Lunch",
    cuisine: "North Indian",
    dietType: "veg",
    datasetStatus: "Added & Verified in pavankumarpalla/FoodCraft (title, ingredients, directions, NER)",
    ingredients: [
      { name: "Whole Black Urad Dal & Rajma (soaked overnight)", amount: "1 cup dal, 1/4 cup rajma" },
      { name: "Fresh Tomato Puree", amount: "3 large tomatoes" },
      { name: "Ginger-Garlic Paste & Kashmiri Chili", amount: "1.5 tbsp, 1.5 tsp" },
      { name: "Unsalted Butter & Fresh Heavy Cream", amount: "3 tbsp each" },
      { name: "Roasted Kasuri Methi & Garam Masala", amount: "1 tsp, 1/2 tsp" }
    ],
    instructions: [
      "Rinse black urad dal and rajma until water runs clear, soak overnight, and pressure cook for 6-7 whistles until melt-in-mouth tender.",
      "Lightly mash a portion of the lentils for natural creamy starchiness.",
      "Melt 2 tbsp butter in a heavy pot, saute ginger-garlic paste for 1 minute, add Kashmiri chili and tomato puree, and cook 8 minutes until glossy.",
      "Stir in cooked lentils with hot water and simmer uncovered on very low flame for 30 minutes, stirring occasionally.",
      "Swirl in remaining butter, heavy cream, garam masala, and crushed kasuri methi; simmer 5 minutes.",
      "Serve piping hot with jeera rice or garlic naan."
    ]
  },
  "paneer-butter-masala": {
    id: "north-paneer-butter-masala",
    title: "Paneer Butter Masala",
    subtitle: "Succulent Paneer Cubes Simmered in Silky Cashew-Tomato Makhani Gravy",
    image: "https://huggingface.co/datasets/pavankumarpalla/FoodCraft-Meal-Planner/resolve/main/images/paneer_curry.jpg",
    mealType: "Lunch",
    cuisine: "North Indian",
    dietType: "veg",
    datasetStatus: "Added & Verified in pavankumarpalla/FoodCraft (title, ingredients, directions, NER)",
    ingredients: [
      { name: "Fresh Paneer Cubes", amount: "250g" },
      { name: "Ripe Red Tomatoes & Raw Cashews", amount: "4 tomatoes, 15 cashews" },
      { name: "Onion, Ginger-Garlic Paste & Whole Spices", amount: "1 onion, 1 tbsp paste" },
      { name: "Kashmiri Red Chili, Garam Masala, Kasuri Methi", amount: "1.5 tsp, 1/2 tsp, 1 tsp" },
      { name: "Unsalted Butter & Fresh Cream", amount: "2.5 tbsp butter, 2 tbsp cream" }
    ],
    instructions: [
      "Saute butter, bay leaf, cardamom, onions, ginger-garlic, tomatoes, and soaked cashews for 8 minutes until tomatoes turn soft.",
      "Remove whole bay leaf, cool slightly, blend completely smooth, and strain through a fine sieve.",
      "Melt butter on low flame, add Kashmiri chili powder, pour in strained puree, and simmer 6 minutes with 1/2 cup warm water, salt, and a pinch of sugar.",
      "Fold in paneer cubes, garam masala, crushed kasuri methi, and fresh cream; simmer gently for 3 minutes.",
      "Serve rich Paneer Butter Masala hot with butter roti, naan, or jeera rice."
    ]
  },
  "butter-chicken": {
    id: "north-butter-chicken",
    title: "Butter Chicken (Murgh Makhani)",
    subtitle: "Char-Grilled Marinated Chicken in Velvety Spiced Tomato-Butter Sauce",
    image: "https://huggingface.co/datasets/pavankumarpalla/FoodCraft-Meal-Planner/resolve/main/images/chicken_curry.jpg",
    mealType: "Lunch",
    cuisine: "North Indian",
    dietType: "non-veg",
    datasetStatus: "Added & Verified in pavankumarpalla/FoodCraft (title, ingredients, directions, NER)",
    ingredients: [
      { name: "Boneless Chicken Thighs", amount: "500g, cubed" },
      { name: "Thick Yogurt, Lemon Juice & Ginger-Garlic", amount: "1/2 cup, 1 tbsp, 1.5 tbsp" },
      { name: "Ripe Tomatoes & Cashews", amount: "4 tomatoes, 15 cashews" },
      { name: "Butter & Heavy Cream", amount: "3 tbsp each" },
      { name: "Kashmiri Chili, Garam Masala & Kasuri Methi", amount: "2 tsp, 1 tsp, 1 tsp" }
    ],
    instructions: [
      "Marinate chicken in yogurt, ginger-garlic, lemon juice, chili powder, and salt for 1 hour.",
      "Sear marinated chicken in hot butter on high flame until lightly charred; set aside.",
      "Simmer tomatoes, cashews, ginger-garlic, chili powder, and butter until mushy; blend silky smooth and strain.",
      "Return sauce to pan, add charred chicken, sugar/honey, garam masala, kasuri methi, and cream.",
      "Simmer 5 minutes until glossy and serve with garlic naan or roti."
    ]
  },
  "aloo-paratha": {
    id: "north-aloo-paratha",
    title: "Aloo Paratha with Curd & Pickle",
    subtitle: "Golden Griddled Whole Wheat Flatbread Stuffed with Spiced Mashed Potatoes",
    image: "https://huggingface.co/datasets/pavankumarpalla/FoodCraft-Meal-Planner/resolve/main/images/paratha.jpg",
    mealType: "Breakfast",
    cuisine: "North Indian",
    dietType: "veg",
    datasetStatus: "Added & Verified in pavankumarpalla/FoodCraft (title, ingredients, directions, NER)",
    ingredients: [
      { name: "Whole Wheat Flour (Atta)", amount: "2 cups" },
      { name: "Boiled Potatoes, smoothly mashed", amount: "3 large" },
      { name: "Green Chilies, Ginger & Coriander", amount: "2 chilies, 1 tsp, 3 tbsp" },
      { name: "Cumin Powder, Amchur & Garam Masala", amount: "1/2 tsp each" },
      { name: "Pure Ghee / Butter", amount: "3 tbsp" }
    ],
    instructions: [
      "Knead whole wheat flour with salt and water into a soft pliable dough; rest 20 minutes.",
      "Mix mashed boiled potatoes cleanly with green chilies, ginger, cumin powder, amchur, chili powder, garam masala, coriander, and salt.",
      "Flatten a dough ball, fill center generously with potato masala, seal pleats cleanly, and roll gently into a 7-inch disc.",
      "Griddle on a hot tawa on medium flame until bubbles form; flip, brush with ghee, and press edges lightly until crisp golden brown.",
      "Serve hot topped with butter alongside chilled curd and mango pickle."
    ]
  },
  "kanda-poha": {
    id: "north-poha",
    title: "Kanda Poha with Roasted Peanuts",
    subtitle: "Fluffy Tempered Flattened Rice with Onions, Peanuts, Curry Leaves & Lemon",
    image: "https://huggingface.co/datasets/pavankumarpalla/FoodCraft-Meal-Planner/resolve/main/images/poha.jpg",
    mealType: "Breakfast",
    cuisine: "North Indian",
    dietType: "veg",
    datasetStatus: "Added & Verified in pavankumarpalla/FoodCraft (title, ingredients, directions, NER)",
    ingredients: [
      { name: "Thick Flattened Rice (Poha)", amount: "2 cups" },
      { name: "Onion (chopped) & Raw Peanuts", amount: "1 medium, 3 tbsp" },
      { name: "Mustard Seeds, Cumin & Curry Leaves", amount: "1/2 tsp each, 1 sprig" },
      { name: "Green Chilies, Turmeric & Sugar", amount: "2 chilies, 1/2 tsp, 1 tsp" },
      { name: "Lemon Juice & Fresh Coriander", amount: "1.5 tbsp, 2 tbsp" }
    ],
    instructions: [
      "Rinse thick poha gently in a strainer for 10 seconds, toss with turmeric, sugar, and salt, and let soften 5 minutes.",
      "Heat oil and fry peanuts until crunchy; set aside.",
      "Crackle mustard seeds, cumin, green chilies, and curry leaves; saute chopped onions for 4 minutes until soft.",
      "Fold in seasoned poha gently, cover and steam on lowest heat for 2 minutes.",
      "Finish with lemon juice, crispy peanuts, and coriander leaves."
    ]
  },
  "kadhi-pakora": {
    id: "north-kadhi-pakora",
    title: "Kadhi Pakora with Steamed Rice",
    subtitle: "Tangy Gram-Flour & Yogurt Curry Studded with Crisp Onion Pakoras",
    image: "https://huggingface.co/datasets/pavankumarpalla/FoodCraft-Meal-Planner/resolve/main/images/full_meals.jpg",
    mealType: "Lunch",
    cuisine: "North Indian",
    dietType: "veg",
    datasetStatus: "Added & Verified in pavankumarpalla/FoodCraft (title, ingredients, directions, NER)",
    ingredients: [
      { name: "Sour Curd (Yogurt)", amount: "1.5 cups" },
      { name: "Besan (Gram Flour)", amount: "1.5 cups total" },
      { name: "Sliced Onions (for Pakoras)", amount: "1 large" },
      { name: "Fenugreek Seeds, Cumin, Hing & Red Chilies", amount: "1/2 tsp each" },
      { name: "Turmeric, Chili Powder & Oil", amount: "1/2 tsp, 1 tsp, 2 tbsp" }
    ],
    instructions: [
      "Mix 1 cup besan, sliced onions, ajwain, chili powder, salt, and water; fry crisp onion pakoras until golden.",
      "Whisk sour curd smoothly with 1/2 cup besan, turmeric, chili powder, and 3.5 cups water with zero lumps.",
      "Temper fenugreek seeds, cumin, hing, and curry leaves in oil, then pour in the yogurt mixture while stirring continuously until boiling.",
      "Simmer on low flame for 20 minutes until thickened, fold in crisp pakoras, and top with sizzling red-chili tadka.",
      "Serve piping hot with steamed basmati rice."
    ]
  },
  "baingan-bharta": {
    id: "north-baingan-bharta",
    title: "Roti with Baingan Bharta",
    subtitle: "Fire-Roasted Smoky Mashed Eggplant Cooked with Onions, Peas & Spices",
    image: "https://huggingface.co/datasets/pavankumarpalla/FoodCraft-Meal-Planner/resolve/main/images/chapati.jpg",
    mealType: "Dinner",
    cuisine: "North Indian",
    dietType: "veg",
    datasetStatus: "Added & Verified in pavankumarpalla/FoodCraft (title, ingredients, directions, NER)",
    ingredients: [
      { name: "Large Glossy Eggplant (Baingan)", amount: "1 large" },
      { name: "Chopped Onions & Tomatoes", amount: "2 onions, 3 tomatoes" },
      { name: "Green Peas, Garlic & Green Chilies", amount: "1/2 cup, 5 cloves, 2 chilies" },
      { name: "Kashmiri Chili, Coriander & Garam Masala", amount: "1 tsp, 1 tsp, 1/2 tsp" },
      { name: "Mustard Oil & Whole Wheat Rotis", amount: "2 tbsp, 3 rotis" }
    ],
    instructions: [
      "Oil eggplant and roast directly over open flame, turning evenly until skin chars and interior turns soft.",
      "Cool, peel blackened skin cleanly, and mash the smoky eggplant pulp.",
      "Heat oil, crackle cumin, saute chopped onions, garlic, ginger, and green chilies until golden.",
      "Cook tomatoes, peas, and spices until oil separates, fold in mashed eggplant and garam masala, and cook 5 minutes.",
      "Garnish with fresh coriander and serve hot with phulkas or rotis."
    ]
  },
  "palak-paneer": {
    id: "north-palak-paneer",
    title: "Palak Paneer with Roti",
    subtitle: "Fresh Cottage Cheese Simmered in Vibrant Blanched Spinach Gravy",
    image: "https://huggingface.co/datasets/pavankumarpalla/FoodCraft-Meal-Planner/resolve/main/images/paneer_curry.jpg",
    mealType: "Dinner",
    cuisine: "North Indian",
    dietType: "veg",
    datasetStatus: "Added & Verified in pavankumarpalla/FoodCraft (title, ingredients, directions, NER)",
    ingredients: [
      { name: "Fresh Spinach Leaves (Palak)", amount: "250g" },
      { name: "Fresh Paneer Cubes", amount: "200g" },
      { name: "Onion, Tomato & Ginger-Garlic Paste", amount: "1 each, 1 tbsp" },
      { name: "Cumin, Garam Masala & Kasuri Methi", amount: "1/2 tsp each" },
      { name: "Ghee & Fresh Cream", amount: "1.5 tbsp, 2 tbsp" }
    ],
    instructions: [
      "Blanch spinach in boiling water 2 minutes, shock immediately in ice water, and blend with green chilies into a bright puree.",
      "Temper cumin in ghee, saute onions golden, add ginger-garlic and chopped tomatoes until soft.",
      "Pour in emerald spinach puree and simmer 4 minutes.",
      "Add paneer cubes, garam masala, kasuri methi, and cream; simmer 3 minutes and serve hot with rotis."
    ]
  },
  "dum-aloo": {
    id: "north-dum-aloo",
    title: "Dum Aloo Kashmiri with Jeera Rice",
    subtitle: "Golden Fried Baby Potatoes Slow-Cooked in Fragrant Fennel-Yogurt Gravy",
    image: "https://huggingface.co/datasets/pavankumarpalla/FoodCraft-Meal-Planner/resolve/main/images/aloo_curry.jpg",
    mealType: "Lunch",
    cuisine: "North Indian",
    dietType: "veg",
    datasetStatus: "Added & Verified in pavankumarpalla/FoodCraft (title, ingredients, directions, NER)",
    ingredients: [
      { name: "Baby Potatoes, boiled & pricked", amount: "400g" },
      { name: "Thick Whisked Yogurt", amount: "1 cup" },
      { name: "Kashmiri Chili & Fennel Powder (Saunf)", amount: "2 tsp, 1.5 tsp" },
      { name: "Dry Ginger Powder & Whole Spices", amount: "1/2 tsp, 3 cardamoms, cloves" },
      { name: "Jeera Rice & Oil", amount: "1.5 cups, 2 tbsp" }
    ],
    instructions: [
      "Prick peeled baby potatoes with a fork and shallow-fry until crisp golden brown.",
      "Whisk yogurt with Kashmiri chili, fennel powder, dry ginger powder, and salt.",
      "Temper whole spices and hing in oil, lower flame, whisk in yogurt gently, and add 1 cup warm water.",
      "Drop in golden potatoes, cover, and dum-simmer 15 minutes until ruby gravy coats potatoes; serve with jeera rice."
    ]
  },
  "khichdi": {
    id: "north-khichdi",
    title: "Moong Dal Khichdi with Papad & Ghee",
    subtitle: "Soothing One-Pot Yellow Lentil & Rice Tempered with Cumin & Pure Ghee",
    image: "https://huggingface.co/datasets/pavankumarpalla/FoodCraft-Meal-Planner/resolve/main/images/full_meals.jpg",
    mealType: "Dinner",
    cuisine: "North Indian",
    dietType: "veg",
    datasetStatus: "Added & Verified in pavankumarpalla/FoodCraft (title, ingredients, directions, NER)",
    ingredients: [
      { name: "Raw Rice & Yellow Split Moong Dal", amount: "1/2 cup each" },
      { name: "Pure Ghee & Cumin Seeds", amount: "2 tbsp, 1/2 tsp" },
      { name: "Turmeric, Hing, Grated Ginger & Red Chili", amount: "1/4 tsp each, 1 tsp ginger" },
      { name: "Water & Roasted Papad", amount: "4 cups water, 2 papads" }
    ],
    instructions: [
      "Wash rice and yellow moong dal cleanly and soak 15 minutes.",
      "Heat ghee in a pressure cooker, crackle cumin seeds, hing, ginger, and dried red chili.",
      "Add rice, dal, turmeric, 4 cups water, and salt; pressure cook 4 whistles until comforting porridge texture.",
      "Drizzle extra melted ghee on top and serve with roasted papad and curd."
    ]
  },
  "egg-bhurji": {
    id: "north-egg-bhurji",
    title: "Egg Bhurji with Paratha",
    subtitle: "Street-Style Indian Spiced Scrambled Eggs with Onions, Tomatoes & Butter",
    image: "https://huggingface.co/datasets/pavankumarpalla/FoodCraft-Meal-Planner/resolve/main/images/egg_curry.jpg",
    mealType: "Dinner",
    cuisine: "North Indian",
    dietType: "non-veg",
    datasetStatus: "Added & Verified in pavankumarpalla/FoodCraft (title, ingredients, directions, NER)",
    ingredients: [
      { name: "Large Fresh Eggs", amount: "4 eggs" },
      { name: "Finely Chopped Onion & Tomatoes", amount: "1 large, 2 medium" },
      { name: "Green Chilies, Ginger & Coriander", amount: "2 chilies, 1 tsp, 2 tbsp" },
      { name: "Cumin, Turmeric, Chili Powder & Garam Masala", amount: "1/2 tsp each" },
      { name: "Butter & Flaky Parathas", amount: "1.5 tbsp, 2 parathas" }
    ],
    instructions: [
      "Heat butter, crackle cumin seeds, and saute chopped onions, green chilies, and ginger until translucent.",
      "Add chopped tomatoes, turmeric, red chili powder, and salt; cook until soft.",
      "Crack eggs directly into the pan and scramble softly until fluffy and moist without overdrying.",
      "Top with garam masala and fresh coriander; serve hot with parathas."
    ]
  },
  "egg-roast": {
    id: "south-egg-roast",
    title: "Egg Roast / Bagara Rice with Egg Curry",
    subtitle: "Hard-Boiled Eggs Simmered in Caramelized Onion, Curry Leaf & Pepper Masala",
    image: "https://huggingface.co/datasets/pavankumarpalla/FoodCraft-Meal-Planner/resolve/main/images/egg_curry.jpg",
    mealType: "Lunch",
    cuisine: "South Indian",
    dietType: "non-veg",
    datasetStatus: "Added & Verified in pavankumarpalla/FoodCraft (title, ingredients, directions, NER)",
    ingredients: [
      { name: "Hard-Boiled Eggs, peeled & scored", amount: "4 eggs" },
      { name: "Thinly Sliced Onions & Chopped Tomatoes", amount: "3 large onions, 2 tomatoes" },
      { name: "Ginger-Garlic Paste & Curry Leaves", amount: "1 tbsp, 2 sprigs" },
      { name: "Kashmiri Chili, Coriander, Fennel & Pepper", amount: "1.5 tsp, 1 tsp, 1/2 tsp each" },
      { name: "Coconut Oil / Cooking Oil", amount: "2.5 tbsp" }
    ],
    instructions: [
      "Saute sliced onions, curry leaves, green chilies, and ginger-garlic slowly in coconut oil for 10 minutes until deep golden brown.",
      "Stir in Kashmiri chili, coriander, fennel, turmeric, and black pepper powder for 1 minute.",
      "Add tomatoes and cook until rich glossy masala forms and oil separates.",
      "Score boiled eggs lightly, nestle into the roast masala with a splash of water, turn gently 4 minutes, and serve hot."
    ]
  },
  "ragi-sangati": {
    id: "south-ragi-sangati",
    title: "Ragi Rice / Ragi Sangati with Curry",
    subtitle: "Traditional Rayalaseema Nutrient-Rich Finger Millet & Rice Balls",
    image: "https://huggingface.co/datasets/pavankumarpalla/FoodCraft-Meal-Planner/resolve/main/images/ragi_sankati.jpg",
    mealType: "Lunch",
    cuisine: "South Indian",
    dietType: "veg",
    datasetStatus: "Added & Verified in pavankumarpalla/FoodCraft (title, ingredients, directions, NER)",
    ingredients: [
      { name: "Ragi Flour (Finger Millet)", amount: "1 cup" },
      { name: "Raw Sona Masoori Rice", amount: "1/2 cup" },
      { name: "Water", amount: "4.5 cups" },
      { name: "Pure Ghee & Salt", amount: "1 tsp, 1/2 tsp" }
    ],
    instructions: [
      "Boil washed raw rice in 4.5 cups salted water until completely soft and mushy with starchy liquid remaining.",
      "Sprinkle ragi flour evenly over the simmering rice without stirring; cover and steam 3 minutes.",
      "Using a sturdy wooden stick or ladle, whisk briskly in circles over low flame until silky smooth with zero lumps.",
      "Fold in ghee, steam 3 minutes, wet palms with cold water, roll into warm Ragi Mudde balls, and serve with chicken/mutton curry."
    ]
  },
  "pulagam": {
    id: "south-pulagam",
    title: "Fish Curry with Pulagam",
    subtitle: "Rayalaseema Ghee-Tempered Rice & Moong Dal Khichdi Paired with Tangy Curry",
    image: "https://huggingface.co/datasets/pavankumarpalla/FoodCraft-Meal-Planner/resolve/main/images/fish_curry.jpg",
    mealType: "Lunch",
    cuisine: "South Indian",
    dietType: "non-veg",
    datasetStatus: "Added & Verified in pavankumarpalla/FoodCraft (title, ingredients, directions, NER)",
    ingredients: [
      { name: "Raw Sona Masoori Rice & Yellow Moong Dal", amount: "1 cup rice, 1/3 cup dal" },
      { name: "Ghee, Cumin, Black Pepper & Curry Leaves", amount: "2 tbsp ghee, 1/2 tsp each" },
      { name: "Fresh Fish Pieces (for Curry)", amount: "350g" },
      { name: "Tamarind Pulp, Onion, Tomato & Garlic", amount: "2 tbsp pulp, 1 each" },
      { name: "Turmeric, Chili & Coriander Powder", amount: "1 tsp each" }
    ],
    instructions: [
      "Temper cumin, peppercorns, cashews, and curry leaves in ghee; pressure cook washed rice, roasted moong dal, turmeric, and water for 3 whistles until fluffy Pulagam forms.",
      "For Fish Curry: Saute onions, garlic, ginger, and curry leaves; add tomatoes and spices until oil separates.",
      "Pour in tamarind extract and 1.5 cups water, bring to a boil, slide in clean fish pieces, and simmer gently 10 minutes without breaking fish.",
      "Serve warm aromatic Pulagam ladled with tangy spicy fish curry."
    ]
  },
  "bisi-bele-bath": {
    id: "south-bisi-bele-bath",
    title: "Bisi Bele Bath with Boondi",
    subtitle: "Karnataka Spiced Lentil-Vegetable-Tamarind Rice Finished with Ghee & Cashews",
    image: "https://huggingface.co/datasets/pavankumarpalla/FoodCraft-Meal-Planner/resolve/main/images/sambar_rice.jpg",
    mealType: "Lunch",
    cuisine: "South Indian",
    dietType: "veg",
    datasetStatus: "Added & Verified in pavankumarpalla/FoodCraft (title, ingredients, directions, NER)",
    ingredients: [
      { name: "Sona Masoori Rice & Toor Dal", amount: "1 cup rice, 1/2 cup dal" },
      { name: "Diced Carrot, Beans, Peas & Potato", amount: "1.5 cups" },
      { name: "Bisi Bele Bath Powder & Tamarind Pulp", amount: "2.5 tbsp each" },
      { name: "Jaggery, Ghee & Roasted Cashews", amount: "1 tsp, 3 tbsp, 12 cashews" },
      { name: "Crispy Khara Boondi", amount: "2 tbsp" }
    ],
    instructions: [
      "Pressure cook rice and toor dal until very soft and creamy.",
      "Simmer mixed diced vegetables in tamarind extract, jaggery, turmeric, and salt until tender.",
      "Whisk bisi bele bath powder in warm water, stir into vegetables, and fold in the cooked rice-dal.",
      "Temper cashews, mustard seeds, dry chilies, hing, and curry leaves in ghee; pour on top and serve with crunchy boondi."
    ]
  },
  "curd-rice": {
    id: "south-curd-rice",
    title: "Curd Rice with Pomegranate",
    subtitle: "Cooling Creamy Tempered Yogurt Rice Topped with Ruby Pomegranate Seeds",
    image: "https://huggingface.co/datasets/pavankumarpalla/FoodCraft-Meal-Planner/resolve/main/images/full_meals.jpg",
    mealType: "Lunch",
    cuisine: "South Indian",
    dietType: "veg",
    datasetStatus: "Added & Verified in pavankumarpalla/FoodCraft (title, ingredients, directions, NER)",
    ingredients: [
      { name: "Soft-Cooked Rice", amount: "1.5 cups" },
      { name: "Fresh Curd (Yogurt) & Milk", amount: "1.25 cups, 1/3 cup" },
      { name: "Pomegranate Arils", amount: "2 tbsp" },
      { name: "Mustard Seeds, Urad Dal, Ginger & Green Chili", amount: "1/2 tsp each" },
      { name: "Curry Leaves & Ghee", amount: "1 sprig, 1 tbsp" }
    ],
    instructions: [
      "Mash warm soft-cooked rice gently and let cool to lukewarm.",
      "Mix in fresh curd, milk (keeps it creamy for hours), and salt smoothly.",
      "Temper mustard seeds, urad dal, minced ginger, green chili, hing, and curry leaves in ghee; pour over the curd rice.",
      "Fold in pomegranate seeds and fresh coriander before serving."
    ]
  },
  "sundal-curry": {
    id: "south-sundal-curry",
    title: "Sundal Curry (Spiced Chickpea Coconut Stir-Fry)",
    subtitle: "Classic South Indian Boiled Chickpeas Tossed with Mustard Tempering & Coconut",
    image: "https://huggingface.co/datasets/pavankumarpalla/FoodCraft-Meal-Planner/resolve/main/images/full_meals.jpg",
    mealType: "Dinner",
    cuisine: "South Indian",
    dietType: "veg",
    datasetStatus: "Added & Verified in pavankumarpalla/FoodCraft (title, ingredients, directions, NER)",
    ingredients: [
      { name: "White or Black Chickpeas (soaked overnight)", amount: "1 cup" },
      { name: "Fresh Grated Coconut", amount: "3 tbsp" },
      { name: "Mustard Seeds, Urad Dal & Hing", amount: "1/2 tsp, 1 tsp, 1/4 tsp" },
      { name: "Dried Red Chilies, Ginger & Curry Leaves", amount: "2 chilies, 1 tsp, 1 sprig" },
      { name: "Coconut Oil & Lemon Juice", amount: "1 tbsp, 1 tsp" }
    ],
    instructions: [
      "Pressure cook soaked chickpeas in salted water for 4-5 whistles until tender yet intact; drain well.",
      "Heat coconut oil, crackle mustard seeds and urad dal until golden.",
      "Add broken dried red chilies, grated ginger, hing, and curry leaves.",
      "Toss boiled chickpeas for 3 minutes, turn off flame, fold in grated coconut and lemon juice, and serve."
    ]
  },
  "masala-dosa": {
    id: "south-masala-dosa",
    title: "Masala Dosa with Sambar",
    subtitle: "Crispy Fermented Crepe Folded Over Turmeric Spiced Potato Masala",
    image: "https://huggingface.co/datasets/pavankumarpalla/FoodCraft-Meal-Planner/resolve/main/images/dosa.jpg",
    mealType: "Breakfast",
    cuisine: "South Indian",
    dietType: "veg",
    datasetStatus: "Added & Verified in pavankumarpalla/FoodCraft (title, ingredients, directions, NER)",
    ingredients: [
      { name: "Fermented Dosa Batter", amount: "2 cups" },
      { name: "Boiled Potatoes, coarsely mashed", amount: "3 medium" },
      { name: "Sliced Onion, Green Chilies & Curry Leaves", amount: "1 onion, 2 chilies, 1 sprig" },
      { name: "Mustard Seeds, Chana Dal & Turmeric", amount: "1/2 tsp each" },
      { name: "Ghee, Sambar & Coconut Chutney", amount: "2 tbsp ghee, for serving" }
    ],
    instructions: [
      "Temper mustard seeds, chana dal, curry leaves, and green chilies; saute onions soft, add turmeric and mashed potatoes into spiced bhaji.",
      "Spread fermented dosa batter thinly on a hot tawa and drizzle ghee around edges until crisp golden brown.",
      "Place warm potato masala across center, fold neatly, and serve hot with sambar and coconut chutney."
    ]
  },
  "tomato-dal": {
    id: "south-tomato-dal",
    title: "Tomato Dal with Steamed Rice",
    subtitle: "Tangy Andhra Pappu Slow-Simmered with Tomatoes & Crisp Garlic Tempering",
    image: "https://huggingface.co/datasets/pavankumarpalla/FoodCraft-Meal-Planner/resolve/main/images/rice_dal_carrot.jpg",
    mealType: "Lunch",
    cuisine: "South Indian",
    dietType: "veg",
    datasetStatus: "Added & Verified in pavankumarpalla/FoodCraft (title, ingredients, directions, NER)",
    ingredients: [
      { name: "Toor Dal (Split Pigeon Peas)", amount: "1 cup" },
      { name: "Juicy Red Tomatoes & Onion", amount: "4 tomatoes, 1 small onion" },
      { name: "Green Chilies, Turmeric & Tamarind", amount: "3 chilies, 1/4 tsp, small pinch" },
      { name: "Crushed Garlic, Mustard, Cumin & Curry Leaves", amount: "4 cloves, 1/2 tsp each" },
      { name: "Ghee & Steamed Rice", amount: "1.5 tbsp, 2 cups rice" }
    ],
    instructions: [
      "Pressure cook toor dal with chopped tomatoes, onion, green chilies, turmeric, chili powder, tamarind, and water for 4 whistles.",
      "Mash smoothly with salt until creamy.",
      "Heat ghee, fry crushed garlic until golden, crackle mustard seeds, cumin, dry red chilies, and curry leaves; pour over hot dal.",
      "Serve steaming hot over rice with melted ghee."
    ]
  }
};
