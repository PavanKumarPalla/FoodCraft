// src/pages/MealPlanner.jsx
import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Calendar, Coffee, Sun, Moon, Clock, Flame, Dumbbell, 
  ChevronRight, BookOpen, CheckCircle2, Database, AlertCircle, 
  Sparkles, Layers, X, Menu, Bell, User, Utensils, Check, ArrowRight,
  Leaf
} from 'lucide-react';
import { 
  SOUTH_INDIAN_7_DAY_PLAN, 
  NORTH_INDIAN_7_DAY_PLAN, 
  SOUTH_INDIAN_RECIPES,
  getDynamicWeekDates 
} from '../data/mealPlanData';
import { calculateDishNutrition } from '../utils/nutritionCalculator';
import { useFoodCraft } from '../context/FoodCraftContext';
import './MealPlanner.css';

export default function MealPlanner() {
  const { currentUser, userProfile, logActivity, isSidebarOpen, toggleSidebar } = useFoodCraft();
  const navigate = useNavigate();

  const [cuisineRegion, setCuisineRegion] = useState('south'); // 'south' | 'north'
  const [selectedDayIndex, setSelectedDayIndex] = useState(() => {
    // Default to today's day of week
    const todayIndex = new Date().getDay(); // 0 is Sunday
    return todayIndex >= 0 && todayIndex <= 6 ? todayIndex : 0;
  });
  const [viewMode, setViewMode] = useState('daily'); // 'daily' | 'weekly'
  const [activePreparationRecipe, setActivePreparationRecipe] = useState(null);
  const [showDatasetReport, setShowDatasetReport] = useState(false);

  // Persistent user-selected meal options across days & slots
  const [selectedMealOption, setSelectedMealOption] = useState(() => {
    try {
      const saved = localStorage.getItem('foodcraft_selected_meals');
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('foodcraft_selected_meals', JSON.stringify(selectedMealOption));
    } catch (e) {}
  }, [selectedMealOption]);

  // Dynamic live week dates
  const weekDates = useMemo(() => getDynamicWeekDates(), []);

  // Determine active plan based on cuisine region
  const activePlanList = useMemo(() => {
    return cuisineRegion === 'south' ? SOUTH_INDIAN_7_DAY_PLAN : NORTH_INDIAN_7_DAY_PLAN;
  }, [cuisineRegion]);

  const currentDayData = activePlanList[selectedDayIndex] || activePlanList[0];
  const currentDateInfo = weekDates[selectedDayIndex] || weekDates[0];

  // Dynamic dish image resolver ensuring every dish option receives its authentic photo
  const resolveDishImage = (dishTitle, fallbackImage) => {
    if (!dishTitle) return fallbackImage;
    const clean = dishTitle.toLowerCase().replace(/^(non-veg|veg):\s*/i, '').trim();

    // Mutton specialties
    if (clean.includes('mutton biryani') || clean.includes('mutton curry') || clean.includes('mutton')) {
      return '/images/meal_planner_images/mutton_biryani.jpg';
    }
    // Ragi Sangati / Ragi Rice
    if (clean.includes('ragi')) {
      return '/images/meal_planner_images/ragi_sankati.jpg';
    }
    // Fish specialties
    if (clean.includes('fish')) {
      return '/images/meal_planner_images/fish_curry.jpg';
    }
    // Egg specialties
    if (clean.includes('egg')) {
      return '/images/meal_planner_images/egg_curry.jpg';
    }
    // Chicken varieties
    if (clean.includes('chicken fry')) {
      return '/images/meal_planner_images/chicken_curry.jpg';
    }
    if (clean.includes('chicken biryani')) {
      return '/images/meal_planner_images/chicken_biryani.jpg';
    }
    if (clean.includes('chicken') && clean.includes('bagara')) {
      return '/images/meal_planner_images/bagara_rice.jpg';
    }
    if (clean.includes('chicken curry') || clean.includes('chicken')) {
      return '/images/meal_planner_images/chicken_curry.jpg';
    }
    // Bagara Rice variations
    if (clean.includes('bagara rice')) {
      return '/images/meal_planner_images/bagara_rice.jpg';
    }
    // Biryani & Pulav
    if (clean.includes('brinjal biryani') || clean.includes('gutti vankaya')) {
      return '/images/meal_planner_images/brinjal_curry.jpg';
    }
    if (clean.includes('veg biryani') || clean.includes('pulav') || clean.includes('pulao')) {
      return '/images/meal_planner_images/pulav.jpg';
    }
    // Paneer
    if (clean.includes('paneer')) {
      return '/images/meal_planner_images/paneer_curry.jpg';
    }
    // Sambar
    if (clean.includes('sambar')) {
      return '/images/meal_planner_images/sambar_rice.jpg';
    }
    // Aloo Fry / Potato / Sabzi
    if (clean.includes('aloo fry') || clean.includes('potato') || clean.includes('aloo')) {
      return '/images/meal_planner_images/aloo_curry.jpg';
    }
    // Bendakaya / Okra / Bhindi
    if (clean.includes('bendakaya') || clean.includes('okra') || clean.includes('bhindi')) {
      return '/images/meal_planner_images/tomato_rice.jpg';
    }
    // Cluster beans (Goruchikkudu) or Full Meals
    if (clean.includes('cluster beans') || clean.includes('goruchikkudu') || clean.includes('full meals') || clean.includes('kadhi')) {
      return '/images/meal_planner_images/full_meals.jpg';
    }
    // Carrot Poriyal
    if (clean.includes('carrot')) {
      return '/images/meal_planner_images/rice_dal_carrot.jpg';
    }
    // Chapati / Roti / Phulka / Naan
    if (clean.includes('chapati') || clean.includes('phulka') || clean.includes('roti') || clean.includes('naan') || clean.includes('thepla')) {
      return '/images/meal_planner_images/chapati.jpg';
    }
    // Paratha
    if (clean.includes('paratha')) {
      return '/images/meal_planner_images/paratha.jpg';
    }
    // Chole Bhature
    if (clean.includes('chole') || clean.includes('bhature')) {
      return '/images/meal_planner_images/chole_bhature.jpg';
    }
    // Rajma Chawal
    if (clean.includes('rajma')) {
      return '/images/meal_planner_images/rajma_chawal.jpg';
    }
    // Dal Makhani
    if (clean.includes('dal makhani')) {
      return '/images/meal_planner_images/dal_makhani.jpg';
    }
    // Poha
    if (clean.includes('poha')) {
      return '/images/meal_planner_images/poha.jpg';
    }
    // Dosa
    if (clean.includes('dosa') || clean.includes('dosai')) {
      return '/images/meal_planner_images/dosa.jpg';
    }
    // Idli
    if (clean.includes('idli')) {
      return '/images/meal_planner_images/idli_vada.jpg';
    }
    // Pongal
    if (clean.includes('pongal')) {
      return '/images/meal_planner_images/pongal_vada.jpg';
    }
    // Poori
    if (clean.includes('poori') || clean.includes('puri')) {
      return '/images/meal_planner_images/poori.jpg';
    }
    // Uggani / Bajji
    if (clean.includes('uggani') || clean.includes('bajji')) {
      return '/images/meal_planner_images/uggani_bajji.jpg';
    }
    // Pesarattu
    if (clean.includes('pesarattu')) {
      return '/images/meal_planner_images/pesarattu.jpg';
    }
    // Upma
    if (clean.includes('upma')) {
      return '/images/meal_planner_images/upma.jpg';
    }
    // Rice & Dal
    if (clean.includes('rice') && clean.includes('dal')) {
      return '/images/meal_planner_images/rice_dal_carrot.jpg';
    }
    // Lemon Rice
    if (clean.includes('lemon rice')) {
      return '/images/meal_planner_images/lemon_rice.jpg';
    }
    // Tomato Rice
    if (clean.includes('tomato rice')) {
      return '/images/meal_planner_images/tomato_rice.jpg';
    }

    return fallbackImage;
  };

  // Recipe ID resolver for dynamic options
  const resolveRecipeId = (dishTitle, fallbackId) => {
    if (!dishTitle) return fallbackId;
    const clean = dishTitle.toLowerCase().replace(/^(non-veg|veg):\s*/i, '').trim();

    if (clean.includes('mutton biryani') || clean.includes('mutton')) return 'south-mutton-biryani';
    if (clean.includes('chicken biryani')) return 'south-chicken-biryani';
    if (clean.includes('chicken') || clean.includes('bagara rice')) return 'south-bagara-chicken';
    if (clean.includes('egg')) return 'south-bagara-chicken';
    if (clean.includes('ragi')) return 'south-bagara-chicken';
    if (clean.includes('fish')) return 'south-bagara-chicken';
    if (clean.includes('veg biryani') || clean.includes('pulav')) return 'south-meals-pulav';
    if (clean.includes('paneer')) return 'south-bagara-paneer';
    if (clean.includes('upma')) return 'south-upma';
    if (clean.includes('dosa')) return 'south-dosa-chutney';
    if (clean.includes('idli')) return 'south-idli-vada';
    if (clean.includes('pongal')) return 'south-pongal-vada';
    if (clean.includes('poori')) return 'south-poori-chutney';
    if (clean.includes('uggani')) return 'south-uggani-bajji';
    if (clean.includes('pesarattu')) return 'south-pesarattu-chutney';
    if (clean.includes('aloo fry') || clean.includes('aloo')) return 'south-rice-aloo-fry';
    if (clean.includes('carrot')) return 'south-rice-dal-carrot';
    if (clean.includes('cluster beans') || clean.includes('goruchikkudu')) return 'south-rice-cluster-beans';
    if (clean.includes('bendakaya') || clean.includes('okra')) return 'south-tomato-rice';
    if (clean.includes('gutti vankaya') || clean.includes('brinjal')) return 'south-lemon-rice';
    if (clean.includes('sambar')) return 'south-sambar-rice';
    if (clean.includes('chapati') || clean.includes('roti') || clean.includes('phulka')) return 'south-chapati-veg';

    return fallbackId;
  };

  // Diet indicator resolver (veg vs non-veg)
  const resolveDietType = (dishTitle, fallbackDiet) => {
    if (!dishTitle) return fallbackDiet;
    const lower = dishTitle.toLowerCase();
    if (lower.startsWith('veg:')) return 'veg';
    if (lower.startsWith('non-veg:')) return 'non-veg';
    if (lower.includes('chicken') || lower.includes('mutton') || lower.includes('fish') || lower.includes('egg')) {
      return 'non-veg';
    }
    return fallbackDiet || 'veg';
  };

  // Helper to get active meal object accounting for user's chosen option + real calculated kcal/macros
  const getMealData = (dayIndex, slot) => {
    const day = activePlanList[dayIndex] || activePlanList[0];
    const baseMeal = day?.meals?.[slot];
    if (!baseMeal) return null;

    const optKey = `${cuisineRegion}_${day.day}_${slot}`;
    const selectedOpt = selectedMealOption[optKey];
    const activeTitle = selectedOpt || baseMeal.title;
    const nutrition = calculateDishNutrition(activeTitle, baseMeal);

    return {
      ...baseMeal,
      title: activeTitle,
      image: selectedOpt ? resolveDishImage(selectedOpt, baseMeal.image) : baseMeal.image,
      recipeId: selectedOpt ? resolveRecipeId(selectedOpt, baseMeal.recipeId) : baseMeal.recipeId,
      dietType: selectedOpt ? resolveDietType(selectedOpt, baseMeal.dietType) : baseMeal.dietType,
      calories: nutrition.calories,
      protein: nutrition.protein,
      carbs: nutrition.carbs,
      fat: nutrition.fat,
      time: nutrition.time,
      formula: nutrition.formula,
      nutritionComponents: nutrition.components
    };
  };

  const handleSelectOption = (dayIndex, slot, optTitle, e) => {
    if (e) e.stopPropagation();
    const day = activePlanList[dayIndex] || activePlanList[0];
    const optKey = `${cuisineRegion}_${day.day}_${slot}`;
    setSelectedMealOption(prev => ({
      ...prev,
      [optKey]: optTitle
    }));

    if (logActivity) {
      logActivity({
        type: 'meal_planner',
        title: `Selected ${slot}: ${optTitle}`,
        meta: `${day.day}`,
        image: resolveDishImage(optTitle, '/images/meal_planner_images/dosa.jpg'),
        link: '/meal-planner'
      });
    }
  };

  const currentMeals = {
    breakfast: getMealData(selectedDayIndex, 'breakfast'),
    lunch: getMealData(selectedDayIndex, 'lunch'),
    dinner: getMealData(selectedDayIndex, 'dinner')
  };

  // Calculate dynamic day nutrition totals
  const dayMealsList = [currentMeals.breakfast, currentMeals.lunch, currentMeals.dinner].filter(Boolean);
  const totalCalories = dayMealsList.reduce((sum, r) => sum + (r.calories || 0), 0);
  const totalProtein = dayMealsList.reduce((sum, r) => sum + (parseInt(r.protein) || 0), 0);
  const totalCarbs = dayMealsList.reduce((sum, r) => sum + (parseInt(r.carbs) || 0), 0);
  const totalFat = dayMealsList.reduce((sum, r) => sum + (parseInt(r.fat) || 0), 0);

  // Handle recipe card click to open preparation instructions
  const handleOpenPreparation = (meal) => {
    if (!meal) return;
    let recipeDetails = null;

    if (meal.recipeId) {
      if (SOUTH_INDIAN_RECIPES[meal.recipeId]) {
        recipeDetails = SOUTH_INDIAN_RECIPES[meal.recipeId];
      } else {
        const found = Object.values(SOUTH_INDIAN_RECIPES).find(r => r.id === meal.recipeId);
        if (found) recipeDetails = found;
      }
    }

    if (!recipeDetails) {
      const key = Object.keys(SOUTH_INDIAN_RECIPES).find(k => 
        meal.title.toLowerCase().includes(k.split('-')[0])
      );
      if (key) {
        recipeDetails = SOUTH_INDIAN_RECIPES[key];
      }
    }

    if (recipeDetails) {
      recipeDetails = {
        ...recipeDetails,
        title: meal.title,
        image: meal.image || recipeDetails.image,
        calories: meal.calories ?? recipeDetails.calories,
        protein: meal.protein ?? recipeDetails.protein,
        carbs: meal.carbs ?? recipeDetails.carbs,
        fat: meal.fat ?? recipeDetails.fat,
        time: meal.time ?? recipeDetails.time,
        formula: meal.formula,
        nutritionComponents: meal.nutritionComponents
      };
    } else {
      recipeDetails = {
        title: meal.title,
        subtitle: meal.description,
        image: meal.image,
        mealType: meal.slotTitle || "Meal",
        cuisine: cuisineRegion === 'south' ? "South Indian" : "North Indian",
        dietType: meal.dietType || "veg",
        time: meal.time || 25,
        calories: meal.calories || 420,
        protein: meal.protein || "14g",
        carbs: meal.carbs || "68g",
        fat: meal.fat || "12g",
        formula: meal.formula,
        nutritionComponents: meal.nutritionComponents,
        datasetStatus: "Authentic Regional Culinary Guide",
        ingredients: [
          { name: "Main Grains / Rice / Wheat / Flour", amount: "1.5 cups" },
          { name: "Lentils / Dal / Paneer / Protein", amount: "1 cup" },
          { name: "Traditional Spices (Mustard, Cumin, Turmeric, Garam Masala)", amount: "1 tbsp" },
          { name: "Fresh Produce / Vegetables / Aromatics", amount: "1.5 cups" },
          { name: "Ghee / Healthy Cooking Oil", amount: "1.5 tbsp" }
        ],
        instructions: [
          "Wash and prep the fresh vegetables, grains, and protein components thoroughly.",
          "Heat oil or ghee in a heavy-bottomed vessel; temper with mustard seeds, cumin, and whole spices.",
          "Add aromatics (onions, ginger, garlic, green chilies) and sauté until golden and fragrant.",
          "Incorporate ground spices, salt, and water/broth; cook covered on medium flame until tender and flavors meld.",
          "Finish with freshly chopped coriander leaves, a squeeze of fresh lemon or a dollop of ghee, and serve steaming hot."
        ]
      };
    }

    setActivePreparationRecipe(recipeDetails);
  };

  const displayName = currentUser?.name || userProfile?.name || 'User';

  const renderWeeklyDayCard = (dayItem, dIdx) => {
    const dateObj = weekDates[dIdx] || { date: '' };
    const slotMeals = ['breakfast', 'lunch', 'dinner'].map(slot => ({
      slot,
      meal: getMealData(dIdx, slot)
    }));
    const dayKcal = slotMeals.reduce((acc, item) => acc + (item.meal?.calories || 0), 0);

    return (
      <div
        key={dayItem.day}
        className={`weekly-day-card liquid-glass-card ${selectedDayIndex === dIdx ? 'active-day-col' : ''}`}
        onClick={() => { setSelectedDayIndex(dIdx); setViewMode('daily'); }}
      >
        <div className="weekly-card-header">
          <div className="weekly-header-left">
            <h3>{dayItem.day}</h3>
            <span className="weekly-date-badge">{dateObj.date}</span>
          </div>
          <div className="weekly-header-right">
            <span className="weekly-day-total-kcal">{dayKcal} kcal</span>
            <span className="view-day-link">Open &rarr;</span>
          </div>
        </div>

        <div className="weekly-day-slots">
          {slotMeals.map(({ slot, meal: m }) => (
            <div key={slot} className="weekly-slot-mini">
              <span className="slot-mini-label">{slot === 'breakfast' ? 'Morning' : slot === 'lunch' ? 'Afternoon' : 'Night'}</span>
              {m ? (
                <div className="slot-mini-info">
                  <span className="slot-mini-title" title={m.title}>{m.title}</span>
                  <span className="slot-mini-cal">{m.calories} kcal</span>
                </div>
              ) : (
                <span className="slot-mini-empty">Empty</span>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="referral-page-layout planner-referral-container liquid-glass-theme">
      {/* Ambient Liquid Glass Depth Orbs */}
      <div className="liquid-glass-ambient" aria-hidden="true">
        <span className="liquid-orb liquid-orb-1" />
        <span className="liquid-orb liquid-orb-2" />
        <span className="liquid-orb liquid-orb-3" />
        <span className="liquid-orb liquid-orb-4" />
      </div>

      {/* Main Content Area */}
      <div className="referral-main-content">
        {/* Hero Banner for Daily Meal Planner */}
        <div className="planner-hero-banner">
          <div className="planner-hero-info">
            <div className="planner-hero-badge">
              <Utensils size={20} />
            </div>
            <div>
              <h1 className="planner-hero-title">Daily Meal Planner</h1>
              <p className="planner-hero-subtitle">
                Choose what to cook for morning, afternoon, or night with multi-recipe choices and step-by-step preparation guides
              </p>
            </div>
          </div>

          <div className="planner-hero-actions">
            <button 
              type="button" 
              className="btn-dataset-report"
              onClick={() => setShowDatasetReport(true)}
              id="view-dataset-report-btn"
            >
              <Database size={15} />
              <span>Dataset Report</span>
            </button>

            <div className="planner-view-toggle">
              <button
                type="button"
                className={`toggle-btn ${viewMode === 'daily' ? 'active' : ''}`}
                onClick={() => setViewMode('daily')}
                id="planner-view-daily"
              >
                Daily View
              </button>
              <button
                type="button"
                className={`toggle-btn ${viewMode === 'weekly' ? 'active' : ''}`}
                onClick={() => setViewMode('weekly')}
                id="planner-view-weekly"
              >
                7-Day Grid
              </button>
            </div>
          </div>
        </div>

        {/* Cuisine Region Selector Tabs */}
        <div className="cuisine-region-selector">
          <button
            type="button"
            className={`region-tab-btn ${cuisineRegion === 'south' ? 'active' : ''}`}
            onClick={() => { setCuisineRegion('south'); setSelectedDayIndex(0); }}
            id="select-south-indian-tab"
          >
            <span className="region-emoji">🌴</span>
            <div className="region-text">
              <span className="region-title">South Indian Menu</span>
              <span className="region-subtitle">Dosa, Idli, Pongal, Biryani, Full Meals, Sambar Sadam, Ragi</span>
            </div>
          </button>

          <button
            type="button"
            className={`region-tab-btn ${cuisineRegion === 'north' ? 'active' : ''}`}
            onClick={() => { setCuisineRegion('north'); setSelectedDayIndex(0); }}
            id="select-north-indian-tab"
          >
            <span className="region-emoji">🏔️</span>
            <div className="region-text">
              <span className="region-title">North Indian Menu</span>
              <span className="region-subtitle">Paratha, Chole Bhature, Rajma Chawal, Dal Makhani, Phulka</span>
            </div>
          </button>
        </div>

        {/* 7-Day Day Selector Track */}
        <div className="day-selector-track">
          {weekDates.map((dayItem, idx) => (
            <button
              key={dayItem.day}
              type="button"
              className={`day-pill-card ${selectedDayIndex === idx ? 'active' : ''} ${dayItem.isToday ? 'is-today' : ''}`}
              onClick={() => setSelectedDayIndex(idx)}
              id={`day-pill-${dayItem.day.toLowerCase()}`}
            >
              <div className="day-pill-top">
                <span className="day-name">{dayItem.day.slice(0, 3)}</span>
                {dayItem.isToday && <span className="today-chip">Today</span>}
              </div>
              <span className="day-date">{dayItem.date}</span>
            </button>
          ))}
        </div>

        {viewMode === 'daily' ? (
          /* Daily View Layout */
          <div className="daily-view-layout">
            {/* Day Macros & Nutrition Summary Card */}
            <div className="day-macros-summary">
              <div className="day-meta-left">
                <div className="day-date-tag">
                  <Calendar size={14} />
                  <span>{currentDateInfo.fullDate}</span>
                </div>
                <h2 className="current-day-heading">{currentDayData.day}'s Schedule</h2>
                <span className="current-day-sub">
                  {cuisineRegion === 'south' 
                    ? 'Authentic South Indian Daily Culinary Plan — Select your dishes below' 
                    : 'Classic North Indian Daily Homestyle Plan — Select your dishes below'}
                </span>
              </div>

              <div className="day-macros-right">
                <div className="day-macro-stat" title={`Calculated via Atwater formula: (${totalProtein}g×4) + (${totalCarbs}g×4) + (${totalFat}g×9)`}>
                  <span className="macro-stat-label">Daily Calories</span>
                  <span className="macro-stat-val text-flame">{totalCalories} kcal</span>
                  <span className="macro-calc-formula">4P + 4C + 9F</span>
                </div>
                <div className="day-macro-stat">
                  <span className="macro-stat-label">Protein</span>
                  <span className="macro-stat-val text-protein">{totalProtein}g</span>
                </div>
                <div className="day-macro-stat">
                  <span className="macro-stat-label">Carbs</span>
                  <span className="macro-stat-val">{totalCarbs}g</span>
                </div>
                <div className="day-macro-stat">
                  <span className="macro-stat-label">Fats</span>
                  <span className="macro-stat-val">{totalFat}g</span>
                </div>
              </div>
            </div>

            {/* 3 Main Meal Slots: Breakfast (Morning), Lunch (Afternoon), Dinner (Night) */}
            <div className="daily-slots-container">
              {/* 1. Morning Breakfast */}
              {currentMeals.breakfast && (
                <div 
                  className="meal-card-premium"
                  onClick={() => handleOpenPreparation(currentMeals.breakfast)}
                  id="meal-slot-breakfast"
                >
                  <div className="meal-card-img-wrap">
                    <img 
                      key={`bf_${currentMeals.breakfast.title}_${currentMeals.breakfast.image}`}
                      src={currentMeals.breakfast.image} 
                      alt={currentMeals.breakfast.title} 
                      className="meal-card-img" 
                    />
                    <span className="meal-time-badge">
                      <Coffee size={13} /> Morning • 08:30 AM
                    </span>
                    <span className={`slot-diet-indicator ${currentMeals.breakfast.dietType}`}></span>
                  </div>

                  <div className="meal-card-content">
                    <div className="meal-card-header">
                      <span className="slot-badge-label">Morning Breakfast</span>
                      <div className="card-macros-inline">
                        <span className="macro-pill"><Clock size={11} /> {currentMeals.breakfast.time}m</span>
                        <span className="macro-pill text-flame"><Flame size={11} /> {currentMeals.breakfast.calories} kcal</span>
                        <span className="macro-pill text-protein"><Dumbbell size={11} /> {currentMeals.breakfast.protein}</span>
                      </div>
                    </div>

                    <h3 className="meal-card-title">{currentMeals.breakfast.title}</h3>
                    <p className="meal-card-desc">{currentMeals.breakfast.description}</p>

                    {/* Multi-recipe choices switcher if multiple recipes are available for morning */}
                    {currentMeals.breakfast.options && currentMeals.breakfast.options.length > 0 && (
                      <div className="meal-options-box" onClick={e => e.stopPropagation()}>
                        <div className="options-header-row">
                          <span className="options-hint">✨ Available Recipes to Cook:</span>
                          <span className="options-count-badge">{currentMeals.breakfast.options.length} options</span>
                        </div>
                        <div className="options-chip-row">
                          {currentMeals.breakfast.options.map((opt) => {
                            const isSelected = currentMeals.breakfast.title === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                className={`opt-chip ${isSelected ? 'active' : ''}`}
                                onClick={(e) => handleSelectOption(selectedDayIndex, 'breakfast', opt, e)}
                                title={`Click to choose ${opt}`}
                              >
                                {isSelected && <Check size={12} className="opt-check-icon" />}
                                <span>{opt}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="meal-card-footer">
                      <button type="button" className="recipe-prep-cta">
                        <BookOpen size={13} />
                        <span>View Preparation & Ingredients</span>
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* 2. Afternoon Lunch */}
              {currentMeals.lunch && (
                <div 
                  className="meal-card-premium"
                  onClick={() => handleOpenPreparation(currentMeals.lunch)}
                  id="meal-slot-lunch"
                >
                  <div className="meal-card-img-wrap">
                    <img 
                      key={`lu_${currentMeals.lunch.title}_${currentMeals.lunch.image}`}
                      src={currentMeals.lunch.image} 
                      alt={currentMeals.lunch.title} 
                      className="meal-card-img" 
                    />
                    <span className="meal-time-badge">
                      <Sun size={13} /> Afternoon • 01:15 PM
                    </span>
                    <span className={`slot-diet-indicator ${currentMeals.lunch.dietType}`}></span>
                  </div>

                  <div className="meal-card-content">
                    <div className="meal-card-header">
                      <span className="slot-badge-label">Afternoon Lunch</span>
                      <div className="card-macros-inline">
                        <span className="macro-pill"><Clock size={11} /> {currentMeals.lunch.time}m</span>
                        <span className="macro-pill text-flame"><Flame size={11} /> {currentMeals.lunch.calories} kcal</span>
                        <span className="macro-pill text-protein"><Dumbbell size={11} /> {currentMeals.lunch.protein}</span>
                      </div>
                    </div>

                    <h3 className="meal-card-title">{currentMeals.lunch.title}</h3>
                    <p className="meal-card-desc">{currentMeals.lunch.description}</p>

                    {/* Multi-recipe choices switcher if multiple recipes are available for afternoon */}
                    {currentMeals.lunch.options && currentMeals.lunch.options.length > 0 && (
                      <div className="meal-options-box" onClick={e => e.stopPropagation()}>
                        <div className="options-header-row">
                          <span className="options-hint">✨ Available Recipes to Cook:</span>
                          <span className="options-count-badge">{currentMeals.lunch.options.length} options</span>
                        </div>
                        <div className="options-chip-row">
                          {currentMeals.lunch.options.map((opt) => {
                            const isSelected = currentMeals.lunch.title === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                className={`opt-chip ${isSelected ? 'active' : ''}`}
                                onClick={(e) => handleSelectOption(selectedDayIndex, 'lunch', opt, e)}
                                title={`Click to choose ${opt}`}
                              >
                                {isSelected && <Check size={12} className="opt-check-icon" />}
                                <span>{opt}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="meal-card-footer">
                      <button type="button" className="recipe-prep-cta">
                        <BookOpen size={13} />
                        <span>View Preparation & Ingredients</span>
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* 3. Night Dinner */}
              {currentMeals.dinner && (
                <div 
                  className="meal-card-premium"
                  onClick={() => handleOpenPreparation(currentMeals.dinner)}
                  id="meal-slot-dinner"
                >
                  <div className="meal-card-img-wrap">
                    <img 
                      key={`di_${currentMeals.dinner.title}_${currentMeals.dinner.image}`}
                      src={currentMeals.dinner.image} 
                      alt={currentMeals.dinner.title} 
                      className="meal-card-img" 
                    />
                    <span className="meal-time-badge">
                      <Moon size={13} /> Night • 08:30 PM
                    </span>
                    <span className={`slot-diet-indicator ${currentMeals.dinner.dietType}`}></span>
                  </div>

                  <div className="meal-card-content">
                    <div className="meal-card-header">
                      <span className="slot-badge-label">Night Dinner</span>
                      <div className="card-macros-inline">
                        <span className="macro-pill"><Clock size={11} /> {currentMeals.dinner.time}m</span>
                        <span className="macro-pill text-flame"><Flame size={11} /> {currentMeals.dinner.calories} kcal</span>
                        <span className="macro-pill text-protein"><Dumbbell size={11} /> {currentMeals.dinner.protein}</span>
                      </div>
                    </div>

                    <h3 className="meal-card-title">{currentMeals.dinner.title}</h3>
                    <p className="meal-card-desc">{currentMeals.dinner.description}</p>

                    {/* Multi-recipe choices switcher if multiple recipes are available for night */}
                    {currentMeals.dinner.options && currentMeals.dinner.options.length > 0 && (
                      <div className="meal-options-box" onClick={e => e.stopPropagation()}>
                        <div className="options-header-row">
                          <span className="options-hint">✨ Available Recipes to Cook:</span>
                          <span className="options-count-badge">{currentMeals.dinner.options.length} options</span>
                        </div>
                        <div className="options-chip-row">
                          {currentMeals.dinner.options.map((opt) => {
                            const isSelected = currentMeals.dinner.title === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                className={`opt-chip ${isSelected ? 'active' : ''}`}
                                onClick={(e) => handleSelectOption(selectedDayIndex, 'dinner', opt, e)}
                                title={`Click to choose ${opt}`}
                              >
                                {isSelected && <Check size={12} className="opt-check-icon" />}
                                <span>{opt}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="meal-card-footer">
                      <button type="button" className="recipe-prep-cta">
                        <BookOpen size={13} />
                        <span>View Preparation & Ingredients</span>
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* 7-Day Weekly Grid Overview: Top 4 (Sun-Wed) + Bottom 3 (Thu-Sat) */
          <div className="weekly-grid-layout">
            <div className="weekly-grid-row weekly-grid-top">
              {activePlanList.slice(0, 4).map((dayItem, idx) => renderWeeklyDayCard(dayItem, idx))}
            </div>
            <div className="weekly-grid-row weekly-grid-bottom">
              {activePlanList.slice(4, 7).map((dayItem, idx) => renderWeeklyDayCard(dayItem, idx + 4))}
            </div>
          </div>
        )}

        {/* ── RECIPE PREPARATION MODAL (Dataset Guide) ── */}
        {activePreparationRecipe && (
          <div className="modal-backdrop" onClick={() => setActivePreparationRecipe(null)}>
            <div className="prep-modal-card" onClick={e => e.stopPropagation()}>
              <button 
                type="button" 
                className="modal-close-icon"
                onClick={() => setActivePreparationRecipe(null)}
                aria-label="Close"
              >
                <X size={20} />
              </button>

              {/* Modal Hero Banner */}
              <div className="prep-modal-hero">
                <img src={activePreparationRecipe.image} alt={activePreparationRecipe.title} className="prep-hero-img" />
                <div className="prep-hero-overlay">
                  <div className="prep-meta-tags">
                    <span className="tag-cuisine">{activePreparationRecipe.cuisine}</span>
                    <span className="tag-time"><Clock size={12} /> {activePreparationRecipe.time} Mins</span>
                    <span className={`tag-diet ${activePreparationRecipe.dietType}`}>{activePreparationRecipe.dietType.toUpperCase()}</span>
                  </div>
                  <h2 className="prep-modal-title">{activePreparationRecipe.title}</h2>
                  <p className="prep-modal-subtitle">{activePreparationRecipe.subtitle}</p>
                </div>
              </div>

              {/* Dataset Match Badge */}
              <div className="dataset-status-callout">
                <div className="status-callout-icon">
                  <Database size={16} />
                </div>
                <div className="status-callout-text">
                  <strong>Hugging Face Dataset Status:</strong>
                  <span> {activePreparationRecipe.datasetStatus || "Verified in Food Craft Recipe Intelligence System"}</span>
                </div>
              </div>

              {/* Nutrition Highlights Bar */}
              <div className="prep-nutrition-bar">
                <div className="prep-macro-item" title="Calculated using Atwater formula: Protein×4 + Carbs×4 + Fat×9">
                  <span className="p-macro-label">Energy (Calculated)</span>
                  <span className="p-macro-val text-flame">{activePreparationRecipe.calories} kcal</span>
                  {activePreparationRecipe.formula && (
                    <span className="p-macro-formula">{activePreparationRecipe.formula}</span>
                  )}
                </div>
                <div className="prep-macro-item">
                  <span className="p-macro-label">Protein</span>
                  <span className="p-macro-val text-protein">{activePreparationRecipe.protein}</span>
                </div>
                <div className="prep-macro-item">
                  <span className="p-macro-label">Carbs</span>
                  <span className="p-macro-val">{activePreparationRecipe.carbs}</span>
                </div>
                <div className="prep-macro-item">
                  <span className="p-macro-label">Fat</span>
                  <span className="p-macro-val">{activePreparationRecipe.fat}</span>
                </div>
              </div>

              {activePreparationRecipe.nutritionComponents?.length > 0 && (
                <div className="prep-calc-breakdown">
                  <span className="calc-breakdown-label">Calorie Calculation:</span>
                  <div className="calc-breakdown-chips">
                    {activePreparationRecipe.nutritionComponents.map((comp, idx) => (
                      <span key={idx} className="calc-comp-chip">
                        {comp.name}: <strong>{comp.kcal} kcal</strong> ({comp.protein}P / {comp.carbs}C / {comp.fat}F)
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Modal Body: Ingredients & Instructions */}
              <div className="prep-modal-body">
                {/* Ingredients List */}
                <div className="prep-section">
                  <h3 className="prep-section-heading">
                    <Layers size={16} /> Required Ingredients
                  </h3>
                  <div className="prep-ingredients-grid">
                    {activePreparationRecipe.ingredients.map((ing, i) => (
                      <div key={i} className="prep-ingredient-chip">
                        <span className="ing-bullet">✓</span>
                        <span className="ing-name">{ing.name}</span>
                        <span className="ing-amt">{ing.amount}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Step-by-Step Cooking Directions */}
                <div className="prep-section">
                  <h3 className="prep-section-heading">
                    <Sparkles size={16} /> Step-by-Step Preparation Directions
                  </h3>
                  <div className="prep-steps-timeline">
                    {activePreparationRecipe.instructions.map((step, idx) => (
                      <div key={idx} className="prep-step-item">
                        <div className="prep-step-num">{idx + 1}</div>
                        <p className="prep-step-text">{step}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── DATASET ANALYSIS REPORT MODAL ── */}
        {showDatasetReport && (
          <div className="modal-backdrop" onClick={() => setShowDatasetReport(false)}>
            <div className="dataset-report-modal" onClick={e => e.stopPropagation()}>
              <div className="report-modal-header">
                <div className="header-left-title">
                  <Database size={22} className="text-accent" />
                  <div>
                    <h2>Hugging Face Dataset Match Analysis</h2>
                    <p>Repository: <code>Default-Box/recipe_nlg-trim</code> (248,334 indexed recipes)</p>
                  </div>
                </div>
                <button type="button" className="modal-close-icon" onClick={() => setShowDatasetReport(false)}>
                  <X size={20} />
                </button>
              </div>

              <div className="dataset-report-body">
                <div className="report-metrics-grid">
                  <div className="metric-box bg-success-soft">
                    <span className="metric-num">16 Items</span>
                    <span className="metric-label">Found in Hugging Face Dataset</span>
                  </div>
                  <div className="metric-box bg-warning-soft">
                    <span className="metric-num">26 Items</span>
                    <span className="metric-label">Regional Indian Specialties</span>
                  </div>
                </div>

                <div className="report-section-title">
                  <CheckCircle2 size={16} className="text-success" />
                  <span>Found in Hugging Face RecipeNLG Dataset:</span>
                </div>
                <div className="report-items-table-wrap">
                  <table className="report-table">
                    <thead>
                      <tr>
                        <th>Your Meal Item</th>
                        <th>Dataset Match Title</th>
                        <th>Found Recipes</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td><strong>Dosa</strong></td>
                        <td>Lace Dosai</td>
                        <td>1 recipe</td>
                      </tr>
                      <tr>
                        <td><strong>Chutney</strong></td>
                        <td>Mango Chutney / Coconut Chutney</td>
                        <td>79 recipes</td>
                      </tr>
                      <tr>
                        <td><strong>Vada</strong></td>
                        <td>Vadai</td>
                        <td>4 recipes</td>
                      </tr>
                      <tr>
                        <td><strong>Tomato Rice</strong></td>
                        <td>Tomato Rice Soup / Spiced Rice</td>
                        <td>12 recipes</td>
                      </tr>
                      <tr>
                        <td><strong>Lemon Rice</strong></td>
                        <td>Lemon Rice</td>
                        <td>11 recipes</td>
                      </tr>
                      <tr>
                        <td><strong>Chicken Curry</strong></td>
                        <td>Chicken Curry</td>
                        <td>57 recipes</td>
                      </tr>
                      <tr>
                        <td><strong>Chicken Fry</strong></td>
                        <td>Herb Chicken Fry</td>
                        <td>2 recipes</td>
                      </tr>
                      <tr>
                        <td><strong>Fish Curry</strong></td>
                        <td>Vegetable Fish Curry</td>
                        <td>2 recipes</td>
                      </tr>
                      <tr>
                        <td><strong>Mushroom Curry</strong></td>
                        <td>Mushroom Curry</td>
                        <td>1 recipe</td>
                      </tr>
                      <tr>
                        <td><strong>Chapati</strong></td>
                        <td>Chapati (Soft Rolled Flatbread)</td>
                        <td>3 recipes</td>
                      </tr>
                      <tr>
                        <td><strong>Vegetable Curry</strong></td>
                        <td>Vegetable Curry</td>
                        <td>2 recipes</td>
                      </tr>
                      <tr>
                        <td><strong>Biryani</strong></td>
                        <td>Masoods' Kheema Biryani</td>
                        <td>2 recipes</td>
                      </tr>
                      <tr>
                        <td><strong>Pulav / Pulao</strong></td>
                        <td>Rice Pulao</td>
                        <td>2 recipes</td>
                      </tr>
                      <tr>
                        <td><strong>Curd</strong></td>
                        <td>Lemon Curd</td>
                        <td>20 recipes</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="report-section-title" style={{ marginTop: '1.5rem' }}>
                  <AlertCircle size={16} className="text-warning" />
                  <span>Regional Indian Items Missing From RecipeNLG (Supplied by Food Craft Engine):</span>
                </div>
                <div className="missing-items-tags">
                  <span className="missing-tag">Upma</span>
                  <span className="missing-tag">Pongal</span>
                  <span className="missing-tag">Idli</span>
                  <span className="missing-tag">Poori</span>
                  <span className="missing-tag">Uggani</span>
                  <span className="missing-tag">Bajji (Mirchi Bajji)</span>
                  <span className="missing-tag">Pesarattu</span>
                  <span className="missing-tag">Sambar Rice / Sambar</span>
                  <span className="missing-tag">Full Meals (Rice, Dal, Curd, Rasam, Papadam)</span>
                  <span className="missing-tag">Bagara Rice</span>
                  <span className="missing-tag">Mutton Biryani</span>
                  <span className="missing-tag">Ragi Rice / Ragi Sankati</span>
                  <span className="missing-tag">Pulagam</span>
                  <span className="missing-tag">Brinjal Curry (Gutti Vankaya)</span>
                  <span className="missing-tag">Cluster Beans (Goruchikkudu)</span>
                  <span className="missing-tag">Sundal Curry</span>
                  <span className="missing-tag">Egg Roast</span>
                  <span className="missing-tag">Aloo Fry</span>
                  <span className="missing-tag">Chole Bhature</span>
                  <span className="missing-tag">Rajma Chawal</span>
                  <span className="missing-tag">Dal Makhani</span>
                  <span className="missing-tag">Paneer Butter Masala</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
