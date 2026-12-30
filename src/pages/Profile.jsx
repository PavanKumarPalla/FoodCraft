// src/pages/Profile.jsx
import React, { useState, useRef, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Heart,
  ChefHat,
  Calendar,
  Activity,
  Clock,
  Flame,
  ArrowRight,
  Pencil,
  User,
  Sparkles,
  X,
} from 'lucide-react';
import { useFoodCraft } from '../context/FoodCraftContext';
import { PREBUILT_DIET_PLANS } from '../data/dietPlanRecipes';
import ImageAdjustModal from '../components/ImageAdjustModal';
import './Profile.css';

export default function Profile() {
  const {
    currentUser,
    userProfile,
    updateProfile,
    recipes,
    favorites,
    favoriteItems,
    toggleFavorite,
    cookedRecipes,
    markCooked,
    recentActivity,
  } = useFoodCraft();

  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);

  // Profile Edit fields
  const [editName, setEditName] = useState(currentUser?.name || userProfile?.name || 'FoodCraft Chef');
  const [editPreference, setEditPreference] = useState(userProfile?.dietaryPreference || 'Vegetarian');
  const [editCalories, setEditCalories] = useState(userProfile?.dailyCalorieTarget || 2000);

  // Avatar Modal
  const [adjustModalOpen, setAdjustModalOpen] = useState(false);
  const [selectedRawImage, setSelectedRawImage] = useState(null);

  const displayName = currentUser?.name || userProfile?.name || 'FoodCraft Chef';
  const displayAvatar =
    userProfile?.avatar && !userProfile.avatar.includes('unsplash.com')
      ? userProfile.avatar
      : null;

  // Real saved favourites matching Favorites.jsx (zero fake/duplicate fallback cards)
  const realFavoriteDishes = useMemo(() => {
    const byId = new Map();
    recipes.forEach((r) => {
      if (r && r.id) byId.set(r.id, r);
    });
    if (favoriteItems && typeof favoriteItems === 'object') {
      Object.values(favoriteItems).forEach((item) => {
        if (item && item.id && !byId.has(item.id)) {
          byId.set(item.id, item);
        }
      });
    }
    return favorites
      .map((id) => byId.get(id))
      .filter(Boolean);
  }, [recipes, favorites, favoriteItems]);

  // Real cooked recipes sorted by count desc
  const topCookedDishes = useMemo(() => {
    if (!Array.isArray(cookedRecipes) || cookedRecipes.length === 0) return [];
    return [...cookedRecipes].sort((a, b) => (b.count || 1) - (a.count || 1));
  }, [cookedRecipes]);

  const totalCookedCount = useMemo(
    () => (Array.isArray(cookedRecipes) ? cookedRecipes.reduce((acc, r) => acc + (r.count || 1), 0) : 0),
    [cookedRecipes]
  );

  // Real diet plans synced with localStorage from DietPlan.jsx
  const { activeDietPlan, customDietPlans } = useMemo(() => {
    let active = PREBUILT_DIET_PLANS[0];
    let custom = [];
    try {
      const savedActive = localStorage.getItem('foodcraft_active_diet_plan');
      if (savedActive) {
        const parsed = JSON.parse(savedActive);
        if (parsed && parsed.name) active = parsed;
      }
      const savedCustom = localStorage.getItem('foodcraft_custom_diet_plans');
      if (savedCustom) {
        const parsedCustom = JSON.parse(savedCustom);
        if (Array.isArray(parsedCustom)) custom = parsedCustom;
      }
    } catch {}
    return { activeDietPlan: active, customDietPlans: custom };
  }, []);

  const dietPlansCount = 1 + customDietPlans.length;

  const activityItems = useMemo(
    () => (Array.isArray(recentActivity) ? recentActivity.slice(0, 4) : []),
    [recentActivity]
  );

  const handleAvatarFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    e.target.value = '';
    const reader = new FileReader();
    reader.onload = (event) => {
      setSelectedRawImage(event.target.result);
      setAdjustModalOpen(true);
    };
    reader.readAsDataURL(file);
  };

  const handleApplyCroppedAvatar = async (croppedDataUrl) => {
    setAdjustModalOpen(false);
    setSelectedRawImage(null);
    try {
      await updateProfile({ avatar: croppedDataUrl });
    } catch (err) {
      console.warn('Failed to save avatar:', err);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    await updateProfile({
      name: editName,
      dietaryPreference: editPreference,
      dailyCalorieTarget: Number(editCalories),
    });
    setShowEditProfileModal(false);
  };

  return (
    <div className="referral-page-layout profile-page-container liquid-glass-profile">
      {/* Static GPU-friendly Liquid Glass Ambient Orbs */}
      <div className="liquid-glass-ambient" aria-hidden="true">
        <span className="liquid-orb liquid-orb-1" />
        <span className="liquid-orb liquid-orb-2" />
        <span className="liquid-orb liquid-orb-3" />
        <span className="liquid-orb liquid-orb-4" />
      </div>

      {/* Hidden file input for Avatar Upload */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleAvatarFileChange}
        accept="image/*"
        style={{ display: 'none' }}
      />

      {/* Main Right Content */}
      <div className="referral-main-content">
        {/* Top Banner */}
        <div className="profile-hero-banner">
          <div className="profile-user-group">
            {/* Avatar with edit pencil badge */}
            <div className="profile-avatar-wrap">
              <div
                className="profile-avatar-circle"
                onClick={() => fileInputRef.current && fileInputRef.current.click()}
                title="Change Profile Photo"
              >
                {displayAvatar ? (
                  <img src={displayAvatar} alt={displayName} className="profile-img-tag" />
                ) : (
                  <User size={46} className="profile-default-user-icon" />
                )}
              </div>
              <button
                className="avatar-pencil-badge"
                onClick={() => fileInputRef.current && fileInputRef.current.click()}
                title="Upload Photo"
                aria-label="Upload Photo"
              >
                <Pencil size={13} />
              </button>
            </div>

            {/* Greetings & Info */}
            <div className="profile-user-texts">
              <div className="profile-greeting-row">
                <h1 className="profile-greeting-name">Hello, {displayName}!</h1>
                <button
                  className="profile-quick-edit-btn"
                  onClick={() => setShowEditProfileModal(true)}
                  title="Edit Profile"
                >
                  <Pencil size={14} />
                </button>
              </div>
              <p className="profile-greeting-sub">Let's cook something delicious today! 👨‍🍳</p>
              <span className="profile-member-date">
                {userProfile?.dietaryPreference || 'Vegetarian'} &bull; Target: {userProfile?.dailyCalorieTarget || 2000} kcal/day
              </span>
            </div>
          </div>

          {/* Right Salad Bowl Image */}
          <div className="profile-hero-decor">
            <img
              src="/images/diet_salad.jpg"
              alt="Culinary Creation"
              className="profile-banner-salad-img"
            />
          </div>
        </div>

        {/* Real Stats Row (No hardcoded fake counts) */}
        <div className="profile-stats-grid">
          {/* Card 1: Real Favourites */}
          <div className="profile-stat-box" onClick={() => navigate('/favorites')}>
            <div className="stat-circle stat-heart-circle">
              <Heart size={24} fill="#ef4444" color="#ef4444" />
            </div>
            <div className="stat-details">
              <span className="stat-big-number">{realFavoriteDishes.length}</span>
              <span className="stat-sub-label">Favourites</span>
            </div>
          </div>

          {/* Card 2: Real Cooked Recipes */}
          <div className="profile-stat-box" onClick={() => navigate('/explore')}>
            <div className="stat-circle stat-chef-circle">
              <ChefHat size={24} className="text-forest-green" />
            </div>
            <div className="stat-details">
              <span className="stat-big-number">{totalCookedCount}</span>
              <span className="stat-sub-label">Cooked Recipes</span>
            </div>
          </div>

          {/* Card 3: Real Diet Plans */}
          <div className="profile-stat-box" onClick={() => navigate('/diet-plan')}>
            <div className="stat-circle stat-calendar-circle">
              <Calendar size={24} className="text-orange" />
            </div>
            <div className="stat-details">
              <span className="stat-big-number">{dietPlansCount}</span>
              <span className="stat-sub-label">Active / Custom Plans</span>
            </div>
          </div>

          {/* Card 4: Real Recent Actions */}
          <div className="profile-stat-box" onClick={() => navigate('/recent-activity')}>
            <div className="stat-circle stat-star-circle">
              <Activity size={24} color="#a855f7" />
            </div>
            <div className="stat-details">
              <span className="stat-big-number">{recentActivity.length}</span>
              <span className="stat-sub-label">Recent Actions</span>
            </div>
          </div>
        </div>

        {/* 2x2 Grid Section */}
        <div className="profile-sections-grid">
          {/* Box 1: Your Favourites (Strictly synced with Favorites page) */}
          <div className="profile-section-card">
            <div className="section-card-header">
              <div className="header-title-left">
                <Heart size={20} fill="#ef4444" color="#ef4444" />
                <h3 className="section-heading">Your Favourites</h3>
              </div>
              <Link to="/favorites" className="view-all-link">
                <span>View All</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            {realFavoriteDishes.length > 0 ? (
              <div className="mini-cards-row">
                {realFavoriteDishes.slice(0, 3).map((dish) => (
                  <div key={dish.id} className="profile-dish-mini-card">
                    <div className="dish-img-wrap">
                      <img
                        src={dish.image || '/images/diet_salad.jpg'}
                        alt={dish.title}
                        className="dish-thumb"
                        onError={(e) => {
                          e.currentTarget.src = '/images/diet_salad.jpg';
                        }}
                      />
                      <button
                        className="mini-fav-btn active"
                        onClick={() => toggleFavorite(dish)}
                        title="Remove from Favourites"
                      >
                        <Heart size={14} fill="#ef4444" color="#ef4444" />
                      </button>
                    </div>

                    <div className="dish-mini-body">
                      <h4 className="dish-name">{dish.title}</h4>
                      <div className="dish-time">
                        <Clock size={13} className="text-green" />
                        <span>{dish.time || 20} mins</span>
                      </div>
                      <button
                        className="btn-dish-action"
                        onClick={() => navigate(`/recipe/${dish.id}`)}
                      >
                        <span>View Recipe</span>
                        <ArrowRight size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="profile-empty-box">
                <Heart size={26} className="text-muted" />
                <p>No favourites saved yet. Heart any recipe while exploring to save it here.</p>
                <button
                  type="button"
                  className="btn-profile-empty"
                  onClick={() => navigate('/explore')}
                >
                  <Sparkles size={14} />
                  <span>Explore Recipes</span>
                </button>
              </div>
            )}
          </div>

          {/* Box 2: Frequently Cooked Recipes */}
          <div className="profile-section-card">
            <div className="section-card-header">
              <div className="header-title-left">
                <ChefHat size={20} className="text-forest-green" />
                <h3 className="section-heading">Frequently Cooked Recipes</h3>
              </div>
              <Link to="/explore" className="view-all-link">
                <span>Explore</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            {topCookedDishes.length > 0 ? (
              <div className="mini-cards-row">
                {topCookedDishes.slice(0, 3).map((dish) => (
                  <div key={dish.id} className="profile-dish-mini-card">
                    <div className="dish-img-wrap">
                      <img
                        src={dish.image || '/images/diet_salad.jpg'}
                        alt={dish.title}
                        className="dish-thumb"
                        onError={(e) => {
                          e.currentTarget.src = '/images/diet_salad.jpg';
                        }}
                      />
                      <span className="cooked-count-badge">
                        <Flame size={12} className="flame-icon" />
                        <span>{dish.count || 1}x</span>
                      </span>
                    </div>

                    <div className="dish-mini-body">
                      <h4 className="dish-name">{dish.title}</h4>
                      <div className="dish-time">
                        <Clock size={13} className="text-green" />
                        <span>{dish.time || 20} mins</span>
                      </div>
                      <button
                        className="btn-dish-action"
                        onClick={() => {
                          markCooked(dish);
                          navigate(`/recipe/${dish.id}`);
                        }}
                      >
                        <span>Cook Again</span>
                        <ArrowRight size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="profile-empty-box">
                <ChefHat size={26} className="text-muted" />
                <p>No cooked recipes tracked yet. Open any recipe and start cooking to log it here.</p>
                <button
                  type="button"
                  className="btn-profile-empty"
                  onClick={() => navigate('/meal-planner')}
                >
                  <span>Open Meal Planner</span>
                </button>
              </div>
            )}
          </div>

          {/* Box 3: Your Diet Plans (Synced with active & custom Diet Plans) */}
          <div className="profile-section-card">
            <div className="section-card-header">
              <div className="header-title-left">
                <Calendar size={20} className="text-forest-green" />
                <h3 className="section-heading">Your Diet Plans</h3>
              </div>
              <Link to="/diet-plan" className="view-all-link">
                <span>View All</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            <div className="diet-plans-list">
              <div className="diet-plan-row" onClick={() => navigate('/diet-plan')}>
                <div className="plan-left-icon green-leaf-bg">
                  <span className="leaf-emoji">🥗</span>
                </div>
                <div className="plan-text-group">
                  <h4 className="plan-row-title">{activeDietPlan.name}</h4>
                  <p className="plan-row-sub">
                    {activeDietPlan.goal} &bull; {activeDietPlan.computedKcal || 1338} kcal/day
                  </p>
                </div>
                <span className="badge-active-green">Active</span>
              </div>

              {customDietPlans
                .filter((p) => p.id !== activeDietPlan.id)
                .slice(0, 1)
                .map((plan) => (
                  <div key={plan.id} className="diet-plan-row" onClick={() => navigate('/diet-plan')}>
                    <div className="plan-left-icon orange-arm-bg">
                      <span className="leaf-emoji">✨</span>
                    </div>
                    <div className="plan-text-group">
                      <h4 className="plan-row-title">{plan.name}</h4>
                      <p className="plan-row-sub">
                        {plan.goal} &bull; {plan.computedKcal} kcal/day
                      </p>
                    </div>
                    <span className="badge-completed-gray">Custom</span>
                  </div>
                ))}
            </div>
          </div>

          {/* Box 4: Recent Activity (Synced with FoodCraftContext) */}
          <div className="profile-section-card">
            <div className="section-card-header">
              <div className="header-title-left">
                <Clock size={20} className="text-forest-green" />
                <h3 className="section-heading">Recent Activity</h3>
              </div>
              <Link to="/recent-activity" className="view-all-link">
                <span>View All</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            {activityItems.length > 0 ? (
              <div className="profile-activity-list">
                {activityItems.map((item, idx) => (
                  <div key={item.id || idx} className="profile-act-row">
                    <div className="act-dot" />
                    <div className="act-texts">
                      <span className="act-title">{item.title}</span>
                    </div>
                    <span className="act-time">{item.meta || 'Recently'}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="profile-empty-box">
                <Clock size={26} className="text-muted" />
                <p>No recent activity recorded yet. Explore recipes or activate a diet plan.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {showEditProfileModal && (
        <div className="diet-modal-overlay" onClick={() => setShowEditProfileModal(false)}>
          <div className="diet-modal-card modal-small" onClick={(e) => e.stopPropagation()}>
            <div className="diet-modal-header">
              <div>
                <span className="modal-chip">Profile Settings</span>
                <h2 className="diet-modal-title">Edit Your Profile</h2>
              </div>
              <button className="diet-modal-close" onClick={() => setShowEditProfileModal(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="diet-modal-form">
              <div className="form-group">
                <label>Your Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="diet-form-input"
                  required
                />
              </div>

              <div className="form-group">
                <label>Dietary Preference</label>
                <select
                  value={editPreference}
                  onChange={(e) => setEditPreference(e.target.value)}
                  className="diet-form-select"
                >
                  <option value="Vegetarian">Vegetarian</option>
                  <option value="Non-Vegetarian">Non-Vegetarian</option>
                  <option value="Vegan">Vegan</option>
                  <option value="Eggetarian">Eggetarian</option>
                </select>
              </div>

              <div className="form-group">
                <label>Daily Calorie Target (kcal)</label>
                <input
                  type="number"
                  value={editCalories}
                  onChange={(e) => setEditCalories(e.target.value)}
                  className="diet-form-input"
                  min="1000"
                  max="4000"
                />
              </div>

              <button type="submit" className="btn-modal-primary">
                Save Changes
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Image Adjust Modal for Cropping Avatar */}
      <ImageAdjustModal
        isOpen={adjustModalOpen}
        imageSrc={selectedRawImage}
        onCancel={() => {
          setAdjustModalOpen(false);
          setSelectedRawImage(null);
        }}
        onApply={handleApplyCroppedAvatar}
      />
    </div>
  );
}
