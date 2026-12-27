// src/pages/DietPlan.jsx
import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Heart,
  Target,
  TrendingUp,
  Utensils,
  Plus,
  Check,
  ChevronRight,
  Sparkles,
  Flame,
  Clock,
  Dumbbell,
  Calendar,
  X,
  ArrowRight,
  Layers,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
import {
  PREBUILT_DIET_PLANS,
  DIET_RECIPES_CATALOG,
  atwaterKcal,
  computeCustomMacros,
  getGoalMatchedRecipes,
} from '../data/dietPlanRecipes';
import {
  fetchAndCacheImage,
  getCachedMealImageSync,
  preloadMealImages,
  toLocalFallbackUrl,
} from '../utils/mealImageCache';
import { useFoodCraft } from '../context/FoodCraftContext';
import './DietPlan.css';

function CachedDietImage({ src, alt, className }) {
  const [resolvedSrc, setResolvedSrc] = useState(() => getCachedMealImageSync(src) || src);

  useEffect(() => {
    let active = true;
    const syncHit = getCachedMealImageSync(src);
    if (syncHit) {
      setResolvedSrc(syncHit);
      return;
    }
    setResolvedSrc(src);
    fetchAndCacheImage(src).then((cachedUrl) => {
      if (active && cachedUrl) setResolvedSrc(cachedUrl);
    });
    return () => {
      active = false;
    };
  }, [src]);

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      className={className}
      decoding="async"
      onError={(e) => {
        const fb = toLocalFallbackUrl(src);
        if (e.currentTarget.getAttribute('src') !== fb) {
          e.currentTarget.src = fb;
        }
      }}
    />
  );
}

const TRACKER_SLOTS = [
  { id: 'breakfast', label: 'Breakfast', share: 0.25 },
  { id: 'lunch', label: 'Lunch', share: 0.35 },
  { id: 'snack', label: 'Evening Snack', share: 0.12 },
  { id: 'dinner', label: 'Dinner', share: 0.28 },
];

export default function DietPlan() {
  const { logActivity } = useFoodCraft();

  // Persist user-created custom diet plans so they remain available in the catalog
  const [customPlans, setCustomPlans] = useState(() => {
    try {
      const saved = localStorage.getItem('foodcraft_custom_diet_plans');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Active plan (synced with localStorage & guaranteed to have computedKcal)
  const [activePlan, setActivePlan] = useState(() => {
    try {
      const saved = localStorage.getItem('foodcraft_active_diet_plan');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.name) {
          const p = parseInt(parsed.protein, 10) || 85;
          const c = parseInt(parsed.carbs, 10) || 155;
          const f = parseInt(parsed.fat, 10) || 42;
          return {
            ...parsed,
            computedKcal: parsed.computedKcal || atwaterKcal(p, c, f),
          };
        }
      }
    } catch {}
    return PREBUILT_DIET_PLANS[0];
  });

  // Daily adherence tracker (saved per calendar day)
  const todayKey = useMemo(() => {
    const d = new Date();
    return `foodcraft_diet_tracker_${d.getFullYear()}_${d.getMonth() + 1}_${d.getDate()}`;
  }, []);

  const [completedSlots, setCompletedSlots] = useState(() => {
    try {
      const saved = localStorage.getItem(todayKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(todayKey, JSON.stringify(completedSlots));
    } catch {}
  }, [todayKey, completedSlots]);

  useEffect(() => {
    try {
      localStorage.setItem('foodcraft_custom_diet_plans', JSON.stringify(customPlans));
    } catch {}
  }, [customPlans]);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [activeRecipeModal, setActiveRecipeModal] = useState(null);
  const [showSuccessToast, setShowSuccessToast] = useState(null);
  const [dietFilterTab, setDietFilterTab] = useState('All');
  const [recipeMealFilter, setRecipeMealFilter] = useState('All');

  // Form states for Create Plan
  const [newPlanName, setNewPlanName] = useState('');
  const [newPlanGoal, setNewPlanGoal] = useState('Weight Loss');
  const [newPlanCalories, setNewPlanCalories] = useState('1400 - 1600 kcal/day');
  const [newPlanDiet, setNewPlanDiet] = useState('Vegetarian');

  const liveCustomMacros = useMemo(
    () => computeCustomMacros(newPlanCalories, newPlanDiet),
    [newPlanCalories, newPlanDiet]
  );

  const allPlans = useMemo(() => [...customPlans, ...PREBUILT_DIET_PLANS], [customPlans]);

  const filteredPlans = useMemo(() => {
    if (dietFilterTab === 'All') return allPlans;
    return allPlans.filter((p) => {
      if (dietFilterTab === 'Custom') return Boolean(p.isCustom);
      if (dietFilterTab === 'Veg') return p.diet === 'Vegetarian' || p.diet === 'Vegan' || p.diet === 'Diabetic Friendly';
      if (dietFilterTab === 'High Protein') return p.diet === 'High Protein';
      if (dietFilterTab === 'Keto / Low Carb') return p.diet === 'Keto' || p.goal.toLowerCase().includes('sugar');
      return true;
    });
  }, [allPlans, dietFilterTab]);

  // Deterministically match recipes strictly to the user's active Goal & Diet Preference (no randomness)
  const allGoalMatchedRecipes = useMemo(
    () => getGoalMatchedRecipes(activePlan, 'All'),
    [activePlan]
  );

  const matchedRecipes = useMemo(
    () => getGoalMatchedRecipes(activePlan, recipeMealFilter),
    [activePlan, recipeMealFilter]
  );

  // Preload curated recipe images into CacheStorage/memory once
  useEffect(() => {
    preloadMealImages(DIET_RECIPES_CATALOG.map((r) => r.image));
  }, []);

  const showToast = (msg) => {
    setShowSuccessToast(msg);
    setTimeout(() => setShowSuccessToast(null), 3500);
  };

  const handleToggleSlot = (slotId) => {
    setCompletedSlots((prev) =>
      prev.includes(slotId) ? prev.filter((id) => id !== slotId) : [...prev, slotId]
    );
  };

  const handleSelectPlan = (plan) => {
    setActivePlan(plan);
    setRecipeMealFilter('All');
    try {
      localStorage.setItem('foodcraft_active_diet_plan', JSON.stringify(plan));
    } catch {}

    showToast(`Activated "${plan.name}" — recipes tailored for ${plan.goal}!`);

    if (logActivity) {
      logActivity({
        type: 'diet_plan',
        title: `Switched active diet plan to: ${plan.name}`,
        meta: `${plan.computedKcal} kcal/day`,
        image: '/images/diet_salad.jpg',
        link: '/diet-plan',
      });
    }
  };

  const handleDeleteCustomPlan = (planId, e) => {
    e.stopPropagation();
    const updated = customPlans.filter((p) => p.id !== planId);
    setCustomPlans(updated);
    if (activePlan.id === planId) {
      const fallback = updated[0] || PREBUILT_DIET_PLANS[0];
      setActivePlan(fallback);
      try {
        localStorage.setItem('foodcraft_active_diet_plan', JSON.stringify(fallback));
      } catch {}
    }
    showToast('Removed custom diet plan.');
  };

  const handleCreatePlanSubmit = (e) => {
    e.preventDefault();
    const finalName = newPlanName.trim() || `${newPlanGoal} Custom Plan`;
    const macros = computeCustomMacros(newPlanCalories, newPlanDiet);

    const filterMap = {
      Vegetarian: 'filterKey=dietType&filterVal=veg',
      Vegan: 'filterKey=healthTags&filterVal=Vegan',
      'High Protein': 'filterKey=healthTags&filterVal=Protein',
      Keto: 'filterKey=healthTags&filterVal=Keto',
      'Diabetic Friendly': 'filterKey=healthTags&filterVal=Low%20Sugar',
      Mediterranean: 'filterKey=healthTags&filterVal=Low%20Salt',
    };

    const recFoodsMap = {
      Vegetarian: ['Moong Dal Pesarattu', 'Ragi Sangati', 'Quinoa Salads', 'Tofu & Paneer', 'Seasonal Greens'],
      Vegan: ['Chickpea Sundal', 'Quinoa Bowls', 'Sprouted Lentils', 'Mixed Vegetables', 'Almonds & Seeds'],
      'High Protein': ['Chicken Masala', 'Egg Roast', 'Paneer Tikka', 'Rajma Chawal', 'Greek Yogurt'],
      Keto: ['Palak Paneer', 'Egg Bhurji', 'Fish Curry', 'Coconut & Ghee', 'Leafy Greens'],
      'Diabetic Friendly': ['Ragi Mudde', 'Moong Pesarattu', 'Chickpea Sundal', 'Kanda Poha', 'High-Fiber Dal'],
      Mediterranean: ['Quinoa Salad', 'Fish Curry', 'Olive Oil & Garlic', 'Legumes & Lentils', 'Walnuts'],
    };

    const customPlan = {
      id: `custom-${Date.now()}`,
      isCustom: true,
      name: finalName,
      tagline: `Personalized ${newPlanDiet} plan tailored for ${newPlanGoal}`,
      calories: newPlanCalories,
      goal: newPlanGoal,
      diet: newPlanDiet,
      protein: macros.protein,
      carbs: macros.carbs,
      fat: macros.fat,
      computedKcal: macros.computedKcal,
      badge: 'Custom Plan',
      color: '#16a34a',
      filterQuery: filterMap[newPlanDiet] || 'filterKey=dietType&filterVal=veg',
      recommendedFoods: recFoodsMap[newPlanDiet] || recFoodsMap.Vegetarian,
      avoidFoods: ['Refined Sugars', 'Deep Fried Snacks', 'Ultra-Processed Foods'],
    };

    setCustomPlans((prev) => [customPlan, ...prev]);
    setActivePlan(customPlan);
    try {
      localStorage.setItem('foodcraft_active_diet_plan', JSON.stringify(customPlan));
    } catch {}

    setShowCreateModal(false);
    setNewPlanName('');
    showToast(`Created & activated "${finalName}" (${macros.computedKcal} kcal)!`);

    if (logActivity) {
      logActivity({
        type: 'diet_plan',
        title: `Created custom diet plan: ${finalName}`,
        meta: `${macros.computedKcal} kcal/day`,
        image: '/images/diet_salad.jpg',
        link: '/diet-plan',
      });
    }
  };

  const handleGoalSubmit = (e) => {
    e.preventDefault();
    const updated = { ...activePlan, goal: newPlanGoal };
    setActivePlan(updated);
    setRecipeMealFilter('All');
    if (updated.isCustom) {
      setCustomPlans((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    }
    try {
      localStorage.setItem('foodcraft_active_diet_plan', JSON.stringify(updated));
    } catch {}
    setShowGoalModal(false);
    showToast(`Updated diet goal to ${newPlanGoal} — recipes tailored for your goal!`);
  };

  const activeKcalTarget =
    activePlan.computedKcal ||
    atwaterKcal(
      parseInt(activePlan.protein, 10) || 85,
      parseInt(activePlan.carbs, 10) || 155,
      parseInt(activePlan.fat, 10) || 42
    );

  const activeFormula = `${parseInt(activePlan.protein, 10) || 85}×4 + ${parseInt(activePlan.carbs, 10) || 155}×4 + ${parseInt(activePlan.fat, 10) || 42}×9`;

  const completedPct = useMemo(() => {
    const shareSum = TRACKER_SLOTS.filter((s) => completedSlots.includes(s.id)).reduce(
      (acc, s) => acc + s.share,
      0
    );
    return Math.round(shareSum * 100);
  }, [completedSlots]);

  const completedKcal = Math.round((activeKcalTarget * completedPct) / 100);

  return (
    <div className="referral-page-layout diet-page-container liquid-glass-theme">
      {/* Static GPU-friendly Liquid Glass Ambient Orbs */}
      <div className="liquid-glass-ambient" aria-hidden="true">
        <span className="liquid-orb liquid-orb-1" />
        <span className="liquid-orb liquid-orb-2" />
        <span className="liquid-orb liquid-orb-3" />
        <span className="liquid-orb liquid-orb-4" />
      </div>

      {/* Main Content */}
      <div className="referral-main-content">
        {/* Success Toast */}
        {showSuccessToast && (
          <div className="diet-toast-message">
            <Check size={18} />
            <span>{showSuccessToast}</span>
          </div>
        )}

        {/* Hero Banner */}
        <div className="diet-hero-banner">
          <div className="diet-hero-info">
            <div className="diet-leaf-badge">
              <span className="diet-leaf-emoji">🥗</span>
            </div>
            <div>
              <h1 className="diet-hero-title">Your Diet Plan</h1>
              <p className="diet-hero-subtitle">
                Eat healthy. Live better. Real macro-calculated nutrition frameworks tailored to your goals.
              </p>
            </div>
          </div>

          <div className="diet-hero-actions">
            <button
              type="button"
              className="btn-create-plan"
              onClick={() => setShowCreateModal(true)}
              id="btn-create-new-plan"
            >
              <Plus size={18} />
              <span>Create New Plan</span>
            </button>

            <div className="diet-hero-salad-wrap">
              <img
                src="/images/diet_salad.jpg"
                alt="Healthy Diet Salad"
                className="diet-hero-salad-img"
              />
            </div>
          </div>
        </div>

        {/* 3 Liquid Glass Dashboard Cards */}
        <div className="diet-cards-grid">
          {/* Card 1: Active Plan */}
          <div className="diet-card active-plan-card">
            <div className="active-plan-content">
              <div className="active-status-badge">
                <Check size={14} className="check-icon" />
                <span>Active Plan</span>
              </div>

              <h2 className="active-plan-name">{activePlan.name}</h2>
              <div className="active-kcal-row">
                <span className="active-plan-calories">{activePlan.calories}</span>
                <span
                  className="active-atwater-chip"
                  title={`Exact Atwater Formula: ${activeFormula}`}
                >
                  <Flame size={12} /> {activeKcalTarget} kcal ({activeFormula})
                </span>
              </div>

              <div className="plan-macro-tags">
                <span className="macro-tag">🥩 {activePlan.protein} Protein</span>
                <span className="macro-tag">🌾 {activePlan.carbs} Carbs</span>
                <span className="macro-tag">🥑 {activePlan.fat} Fats</span>
              </div>

              <button
                type="button"
                className="btn-view-plan-details"
                onClick={() => {
                  const catalogElem = document.getElementById('diet-catalog-section');
                  if (catalogElem) catalogElem.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <span>Explore All Plans</span>
                <ChevronRight size={16} />
              </button>
            </div>

            {/* Wellness Figure Graphic */}
            <div className="active-plan-figure-graphic" aria-hidden="true">
              <svg viewBox="0 0 100 150" className="figure-svg" fill="none">
                <circle cx="50" cy="14" r="10" fill="#22c55e" />
                <path
                  d="M44 28 C40 36 38 46 41 58 C43 64 42 74 39 84 C37 94 38 106 41 120 L38 148 C40 150 43 150 45 149 L47 114 L53 114 L55 149 C57 150 60 150 62 148 L59 120 C62 106 63 94 61 84 C58 74 57 64 59 58 C62 46 60 36 56 28 C53 25 47 25 44 28 Z"
                  fill="url(#figureGreenGrad)"
                />
                <path d="M28 118 C22 108 18 114 20 128 C25 128 27 124 28 118 Z" fill="#86efac" />
                <path d="M72 112 C79 104 84 110 80 125 C75 124 73 118 72 112 Z" fill="#4ade80" />
                <path d="M68 85 C76 80 80 88 74 98 C70 96 69 90 68 85 Z" fill="#bbf7d0" />
                <defs>
                  <linearGradient id="figureGreenGrad" x1="50" y1="4" x2="50" y2="150" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#4ade80" />
                    <stop offset="0.6" stopColor="#22c55e" />
                    <stop offset="1" stopColor="#15803d" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>

          {/* Card 2: Interactive Today's Diet Progress Tracker */}
          <div className="diet-card plan-overview-card">
            <div className="tracker-card-header">
              <h3 className="card-section-title" style={{ margin: 0 }}>Today's Tracker</h3>
              <span className="tracker-kcal-pill">
                {completedKcal} / {activeKcalTarget} kcal
              </span>
            </div>

            <div className="tracker-progress-wrap">
              <div className="tracker-progress-bar">
                <div
                  className="tracker-progress-fill"
                  style={{ width: `${completedPct}%` }}
                />
              </div>
              <span className="tracker-pct-label">{completedPct}% of daily target</span>
            </div>

            <div className="tracker-slots-grid">
              {TRACKER_SLOTS.map((slot) => {
                const done = completedSlots.includes(slot.id);
                const slotKcal = Math.round(activeKcalTarget * slot.share);
                return (
                  <button
                    key={slot.id}
                    type="button"
                    className={`tracker-slot-btn ${done ? 'checked' : ''}`}
                    onClick={() => handleToggleSlot(slot.id)}
                  >
                    <span className="tracker-check-box">
                      {done && <Check size={12} />}
                    </span>
                    <div className="tracker-slot-text">
                      <span className="tracker-slot-name">{slot.label}</span>
                      <span className="tracker-slot-kcal">{slotKcal} kcal</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="overview-details-box">
              <div className="overview-detail-row">
                <span>Preference</span>
                <strong>{activePlan.diet}</strong>
              </div>
              <div className="overview-detail-row">
                <span>Meals Completed</span>
                <strong>{completedSlots.length} / 4 today</strong>
              </div>
            </div>
          </div>

          {/* Card 3: Diet Goals */}
          <div className="diet-card diet-goals-card">
            <h3 className="card-section-title">Diet Goals</h3>

            <div className="goals-center-content">
              <div className="goal-target-circle">
                <Target size={36} className="text-target-red" />
              </div>
              <span className="goal-name-text">{activePlan.goal}</span>
              <span className="goal-sub-text">
                {activePlan.recommendedFoods?.slice(0, 2).join(' • ')}
              </span>

              <button
                type="button"
                className="btn-edit-goal"
                onClick={() => {
                  setNewPlanGoal(activePlan.goal);
                  setShowGoalModal(true);
                }}
              >
                <span>Edit Goal</span>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Banner CTA to Daily Meal Planner */}
        <div className="meal-planner-callout-banner">
          <div className="callout-content">
            <div className="callout-icon-wrap">
              <Calendar size={26} className="text-forest-green" />
            </div>
            <div>
              <h3>Daily Meal Planner Schedule</h3>
              <p>Looking for your 7-day South &amp; North Indian timetable with breakfast, lunch, and dinner recipe choices?</p>
            </div>
          </div>
          <Link to="/meal-planner" className="btn-callout-action">
            <span>Open Daily Meal Planner</span>
            <ArrowRight size={16} />
          </Link>
        </div>

        {/* Goal-Matched Diet Recipes (Placed First & Kept Entirely On-Page) */}
        <div className="curated-diet-recipes-section" id="diet-recipes-section">
          <div className="section-header-row">
            <div>
              <h2 className="section-title">
                Recipes for Your Goal: {activePlan.goal}
              </h2>
              <p className="section-subtitle">
                Tailored to <strong>{activePlan.name}</strong> ({activePlan.diet}) &mdash; click any dish to view full ingredients &amp; preparation steps right here
              </p>
            </div>

            <div className="diet-filter-tabs" role="tablist">
              {['All', 'Breakfast', 'Lunch', 'Dinner'].map((mealTab) => {
                const count =
                  mealTab === 'All'
                    ? allGoalMatchedRecipes.length
                    : allGoalMatchedRecipes.filter((r) => r.mealType === mealTab).length;
                if (mealTab !== 'All' && count === 0) return null;
                return (
                  <button
                    key={mealTab}
                    type="button"
                    className={`diet-filter-pill ${recipeMealFilter === mealTab ? 'active' : ''}`}
                    onClick={() => setRecipeMealFilter(mealTab)}
                  >
                    {mealTab} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="diet-recipes-grid">
            {matchedRecipes.map((r) => (
              <div
                key={r.id}
                className="diet-recipe-card"
                onClick={() => setActiveRecipeModal(r)}
              >
                <div className="recipe-card-img-wrap">
                  <CachedDietImage src={r.image} alt={r.title} className="recipe-card-img" />
                  <span className="recipe-cal-badge">{r.calories} kcal</span>
                  <span className="recipe-slot-pill">{r.mealType}</span>
                </div>
                <div className="recipe-card-content">
                  <div className="recipe-meta-tags">
                    <span className="recipe-goal-badge">{r.goalMatchLabel}</span>
                    {r.tags.slice(0, 2).map((t) => (
                      <span key={t} className="recipe-tag-pill">{t}</span>
                    ))}
                  </div>
                  <h4 className="recipe-card-title">{r.title}</h4>
                  <p className="recipe-card-sub">{r.subtitle}</p>
                  <div className="recipe-card-specs">
                    <span><Clock size={14} /> {r.time}m</span>
                    <span><Dumbbell size={14} /> {r.protein} Prot</span>
                    <span className="view-steps-cta">Steps &rarr;</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Explore Scientific Diet Plans (Moved Last) */}
        <div className="diet-catalog-section" id="diet-catalog-section">
          <div className="section-header-row">
            <div>
              <h2 className="section-title">Explore Scientific Diet Plans</h2>
              <p className="section-subtitle">
                Every plan uses real Atwater macronutrient math (4P + 4C + 9F) to adapt your daily nutrition targets
              </p>
            </div>

            <div className="diet-filter-tabs" role="tablist">
              {['All', 'Veg', 'High Protein', 'Keto / Low Carb', ...(customPlans.length > 0 ? ['Custom'] : [])].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={`diet-filter-pill ${dietFilterTab === tab ? 'active' : ''}`}
                  onClick={() => setDietFilterTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="diet-plans-grid">
            {filteredPlans.map((plan) => {
              const isActive = activePlan.id === plan.id || activePlan.name === plan.name;
              const planKcal =
                plan.computedKcal ||
                atwaterKcal(
                  parseInt(plan.protein, 10) || 85,
                  parseInt(plan.carbs, 10) || 155,
                  parseInt(plan.fat, 10) || 42
                );
              return (
                <div
                  key={plan.id}
                  className={`diet-plan-item-card ${isActive ? 'selected-plan' : ''}`}
                >
                  <div className="plan-item-top">
                    <span
                      className="plan-badge-pill"
                      style={{ color: plan.color, background: `${plan.color}18` }}
                    >
                      {plan.badge}
                    </span>

                    <div className="plan-top-right">
                      {isActive && (
                        <span className="active-tag-chip">
                          <Check size={12} /> Active
                        </span>
                      )}
                      {plan.isCustom && (
                        <button
                          type="button"
                          className="btn-delete-custom"
                          title="Delete custom plan"
                          onClick={(e) => handleDeleteCustomPlan(plan.id, e)}
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>

                  <h3 className="plan-item-title">{plan.name}</h3>
                  <p className="plan-item-tagline">{plan.tagline}</p>

                  <div className="plan-item-specs">
                    <div className="spec-item">
                      <span className="spec-label">Daily Target</span>
                      <strong className="spec-val calories-val">{planKcal} kcal</strong>
                      <span className="spec-range">{plan.calories}</span>
                    </div>
                    <div className="spec-item">
                      <span className="spec-label">Primary Goal</span>
                      <strong className="spec-val">{plan.goal}</strong>
                      <span className="spec-range">{plan.diet}</span>
                    </div>
                  </div>

                  <div className="plan-macros-row">
                    <div className="macro-chip">🥩 <span>{plan.protein}</span> Prot</div>
                    <div className="macro-chip">🌾 <span>{plan.carbs}</span> Carbs</div>
                    <div className="macro-chip">🥑 <span>{plan.fat}</span> Fat</div>
                  </div>

                  <div className="food-suggestions-box">
                    <div className="food-group">
                      <span className="group-label text-green">✓ Recommended:</span>
                      <span className="group-items">{plan.recommendedFoods.join(', ')}</span>
                    </div>
                    <div className="food-group">
                      <span className="group-label text-red">✕ Limit:</span>
                      <span className="group-items">{plan.avoidFoods.join(', ')}</span>
                    </div>
                  </div>

                  <div className="plan-card-footer">
                    {isActive ? (
                      <button type="button" className="btn-plan-active" disabled>
                        <Check size={16} />
                        <span>Currently Active</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn-select-plan"
                        onClick={() => handleSelectPlan(plan)}
                      >
                        <span>Activate This Plan</span>
                        <ChevronRight size={16} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Create New Plan Modal (with Real Live Atwater Macro Preview) */}
      {showCreateModal && (
        <div className="diet-modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="diet-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Create Custom Diet Plan</h3>
              <button type="button" className="modal-close" onClick={() => setShowCreateModal(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreatePlanSubmit} className="modal-body">
              <div className="form-group">
                <label>Plan Name</label>
                <input
                  type="text"
                  placeholder="e.g. Clean Energy Routine"
                  value={newPlanName}
                  onChange={(e) => setNewPlanName(e.target.value)}
                  className="modal-text-input"
                  required
                />
              </div>

              <div className="form-group">
                <label>Health Goal</label>
                <select
                  value={newPlanGoal}
                  onChange={(e) => setNewPlanGoal(e.target.value)}
                  className="modal-select-input"
                >
                  <option value="Weight Loss">Weight Loss (Caloric Deficit)</option>
                  <option value="Muscle Gain">Muscle Gain (High Protein)</option>
                  <option value="Balanced Health">Balanced Health &amp; Longevity</option>
                  <option value="Blood Sugar Control">Blood Sugar Control (Low GI)</option>
                  <option value="Heart Health">Cardiovascular Heart Health</option>
                </select>
              </div>

              <div className="form-group">
                <label>Daily Calorie Target</label>
                <select
                  value={newPlanCalories}
                  onChange={(e) => setNewPlanCalories(e.target.value)}
                  className="modal-select-input"
                >
                  <option value="1200 - 1400 kcal/day">1200 - 1400 kcal/day (Intense Cut)</option>
                  <option value="1400 - 1600 kcal/day">1400 - 1600 kcal/day (Moderate Deficit)</option>
                  <option value="1800 - 2000 kcal/day">1800 - 2000 kcal/day (Maintenance)</option>
                  <option value="2200 - 2500 kcal/day">2200 - 2500 kcal/day (Lean Bulk)</option>
                </select>
              </div>

              <div className="form-group">
                <label>Dietary Preference</label>
                <select
                  value={newPlanDiet}
                  onChange={(e) => setNewPlanDiet(e.target.value)}
                  className="modal-select-input"
                >
                  <option value="Vegetarian">Pure Vegetarian</option>
                  <option value="Vegan">Vegan (Plant Based)</option>
                  <option value="High Protein">High Protein Non-Veg / Mixed</option>
                  <option value="Keto">Keto (Low Carb)</option>
                  <option value="Diabetic Friendly">Diabetic Friendly (Low GI)</option>
                  <option value="Mediterranean">Mediterranean Heart Healthy</option>
                </select>
              </div>

              {/* Live Calculated Macro Preview */}
              <div className="live-macro-preview-box">
                <div className="preview-header">
                  <span>Calculated Daily Breakdown (4P + 4C + 9F)</span>
                  <strong>{liveCustomMacros.computedKcal} kcal</strong>
                </div>
                <div className="preview-chips">
                  <span>🥩 Protein: <strong>{liveCustomMacros.protein}</strong></span>
                  <span>🌾 Carbs: <strong>{liveCustomMacros.carbs}</strong></span>
                  <span>🥑 Fat: <strong>{liveCustomMacros.fat}</strong></span>
                </div>
              </div>

              <div className="modal-actions-row">
                <button
                  type="button"
                  className="btn-modal-cancel"
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-modal-save">
                  Save &amp; Activate Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Goal Modal */}
      {showGoalModal && (
        <div className="diet-modal-overlay" onClick={() => setShowGoalModal(false)}>
          <div className="diet-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Edit Diet Health Goal</h3>
              <button type="button" className="modal-close" onClick={() => setShowGoalModal(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleGoalSubmit} className="modal-body">
              <div className="form-group">
                <label>Select Target Goal</label>
                <select
                  value={newPlanGoal}
                  onChange={(e) => setNewPlanGoal(e.target.value)}
                  className="modal-select-input"
                >
                  <option value="Weight Loss">Weight Loss</option>
                  <option value="Muscle Gain">Muscle Gain</option>
                  <option value="Balanced Health">Balanced Health</option>
                  <option value="Blood Sugar Control">Blood Sugar Control</option>
                  <option value="Heart Health">Cardiovascular Health</option>
                  <option value="Athletic Endurance">Athletic Endurance</option>
                </select>
              </div>

              <div className="modal-actions-row">
                <button
                  type="button"
                  className="btn-modal-cancel"
                  onClick={() => setShowGoalModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-modal-save">
                  Save Goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Curated Diet Recipe Preparation Modal */}
      {activeRecipeModal && (
        <div className="diet-modal-overlay" onClick={() => setActiveRecipeModal(null)}>
          <div className="diet-prep-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="prep-close-btn"
              onClick={() => setActiveRecipeModal(null)}
              aria-label="Close"
            >
              <X size={20} />
            </button>

            <div className="diet-prep-hero">
              <CachedDietImage
                src={activeRecipeModal.image}
                alt={activeRecipeModal.title}
                className="diet-prep-hero-img"
              />
              <div className="diet-prep-hero-overlay">
                <div className="diet-prep-tags">
                  <span className="prep-pill">{activeRecipeModal.mealType}</span>
                  <span className="prep-pill"><Clock size={12} /> {activeRecipeModal.time} mins</span>
                  <span className={`prep-diet-pill ${activeRecipeModal.dietType}`}>
                    {activeRecipeModal.dietType.toUpperCase()}
                  </span>
                </div>
                <h2 className="diet-prep-title">{activeRecipeModal.title}</h2>
                <p className="diet-prep-subtitle">{activeRecipeModal.subtitle}</p>
              </div>
            </div>

            <div className="diet-prep-macros-bar">
              <div className="prep-macro-cell">
                <span className="pm-label">Energy (Atwater)</span>
                <strong className="pm-val text-orange">{activeRecipeModal.calories} kcal</strong>
                <span className="pm-formula">{activeRecipeModal.formula}</span>
              </div>
              <div className="prep-macro-cell">
                <span className="pm-label">Protein</span>
                <strong className="pm-val text-forest-green">{activeRecipeModal.protein}</strong>
              </div>
              <div className="prep-macro-cell">
                <span className="pm-label">Carbs</span>
                <strong className="pm-val">{activeRecipeModal.carbs}</strong>
              </div>
              <div className="prep-macro-cell">
                <span className="pm-label">Fats</span>
                <strong className="pm-val">{activeRecipeModal.fat}</strong>
              </div>
            </div>

            <div className="diet-prep-body">
              <div>
                <h3 className="prep-heading">
                  <Layers size={16} /> Required Ingredients
                </h3>
                <div className="prep-ing-grid">
                  {activeRecipeModal.ingredients.map((ing, i) => (
                    <div key={i} className="prep-ing-chip">
                      <CheckCircle2 size={14} className="text-forest-green" />
                      <span className="ing-label">{ing.name}</span>
                      <span className="ing-qty">{ing.amount}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="prep-heading">
                  <Sparkles size={16} /> Step-by-Step Preparation
                </h3>
                <div className="prep-steps-list">
                  {activeRecipeModal.instructions.map((step, idx) => (
                    <div key={idx} className="prep-step-row">
                      <span className="prep-step-badge">{idx + 1}</span>
                      <p>{step}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
