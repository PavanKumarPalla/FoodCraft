// src/pages/Favorites.jsx
import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Heart,
  Search,
  Clock,
  ArrowRight,
  UtensilsCrossed,
  Sparkles,
} from 'lucide-react';
import { useFoodCraft } from '../context/FoodCraftContext';
import './Favorites.css';

export default function Favorites() {
  const {
    recipes,
    favorites,
    favoriteItems,
    toggleFavorite,
  } = useFoodCraft();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('Recently Added');

  // Resolve only the user's real saved favorites (from local catalog + saved dynamic recipe metadata)
  const userFavoriteList = useMemo(() => {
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

  // Filter & sort
  const displayedFavorites = useMemo(() => {
    let list = [...userFavoriteList];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (r) =>
          (r.title && r.title.toLowerCase().includes(q)) ||
          (r.cuisine && r.cuisine.toLowerCase().includes(q))
      );
    }

    if (sortBy === 'Cooking Time') {
      list.sort((a, b) => (a.time || 0) - (b.time || 0));
    } else if (sortBy === 'Name') {
      list.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    } else if (sortBy === 'Calories') {
      list.sort((a, b) => (a.calories || 0) - (b.calories || 0));
    }

    return list;
  }, [userFavoriteList, searchQuery, sortBy]);

  return (
    <div className="referral-page-layout favorites-page-container">
      {/* Main Right Content */}
      <div className="referral-main-content">
        {/* Header Hero Banner */}
        <div className="fav-hero-banner">
          <div className="fav-hero-info">
            <div className="fav-heart-badge">
              <Heart size={26} fill="#ef4444" color="#ef4444" />
            </div>
            <div>
              <h1 className="fav-hero-title">Your Favourites</h1>
              <p className="fav-hero-subtitle">Your favourite recipes, all in one place!</p>
            </div>
          </div>

          {/* Decorative watermark graphics */}
          <div className="fav-decor-doodle">
            <UtensilsCrossed size={42} className="decor-icon-faint" />
            <span className="decor-leaf-watermark">🌿</span>
          </div>
        </div>

        {/* Search & Sort Controls Row */}
        <div className="fav-controls-row">
          <div className="fav-search-input-wrapper">
            <Search size={18} className="search-field-icon" />
            <input
              type="text"
              placeholder="Search your favourite recipes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="fav-search-input"
            />
          </div>

          <div className="fav-sort-wrapper">
            <label htmlFor="fav-sort-select" className="fav-sort-label">Sort by:</label>
            <select
              id="fav-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="fav-sort-select"
            >
              <option value="Recently Added">Recently Added</option>
              <option value="Cooking Time">Cooking Time</option>
              <option value="Name">Name (A-Z)</option>
              <option value="Calories">Lowest Calories</option>
            </select>
          </div>
        </div>

        {/* Recipes Grid */}
        {displayedFavorites.length > 0 ? (
          <div className="fav-recipes-grid">
            {displayedFavorites.map((recipe) => (
              <div key={recipe.id} className="fav-recipe-card">
                <div className="fav-card-image-wrap">
                  <img
                    src={recipe.image || '/images/diet_salad.jpg'}
                    alt={recipe.title}
                    className="fav-card-image"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = '/images/diet_salad.jpg';
                    }}
                  />
                  {/* Heart Action Button */}
                  <button
                    className="fav-card-heart-btn active"
                    onClick={() => toggleFavorite(recipe)}
                    title="Remove from Favourites"
                    aria-label="Remove from Favourites"
                  >
                    <Heart size={18} fill="#ef4444" color="#ef4444" />
                  </button>
                </div>

                <div className="fav-card-body">
                  <h3 className="fav-card-title">{recipe.title}</h3>
                  <div className="fav-card-meta">
                    <Clock size={16} className="clock-icon" />
                    <span>{recipe.time || 20} mins</span>
                  </div>

                  <button
                    className="fav-card-action-btn"
                    onClick={() => navigate(`/recipe/${recipe.id}`)}
                  >
                    <span>View Recipe</span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="fav-empty-container">
            <div className="fav-empty-card">
              <div className="empty-heart-ring">
                <Heart size={44} className="text-heart-empty" />
              </div>
              <h2 className="empty-title">
                {searchQuery ? `No saved recipes match "${searchQuery}"` : 'No favourites added yet!'}
              </h2>
              <p className="empty-desc">
                {searchQuery
                  ? 'Try searching for a different keyword or check your spelling.'
                  : 'Start exploring our 2.2M+ RecipeNLG collection and tap the heart icon on any recipe to save it here!'}
              </p>
              {!searchQuery && (
                <button
                  className="btn-explore-green"
                  onClick={() => navigate('/explore')}
                >
                  <Sparkles size={18} />
                  <span>Explore 2.2M+ Recipes</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
