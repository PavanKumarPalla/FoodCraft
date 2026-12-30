// src/context/FoodCraftContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import { INITIAL_RECIPES, INITIAL_USER_PROFILE, WEEKLY_MEAL_PLAN } from '../data/mockData';

const FoodCraftContext = createContext();

export function FoodCraftProvider({ children }) {
  const [recipes, setRecipes] = useState(() => {
    const saved = localStorage.getItem('foodcraft_recipes');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= INITIAL_RECIPES.length) {
          return parsed;
        }
      } catch (e) {
        // fallback
      }
    }
    return INITIAL_RECIPES;
  });


  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem('foodcraft_favorites');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          // Clear any legacy mock initial favorites ['rcp-1', 'rcp-3', 'rcp-7']
          const cleaned = parsed.filter(id => !['rcp-1', 'rcp-3', 'rcp-7'].includes(id));
          return cleaned;
        }
      } catch (e) {}
    }
    return [];
  });

  // Cache metadata for favorited recipes (especially dynamic RecipeNLG results)
  const [favoriteItems, setFavoriteItems] = useState(() => {
    try {
      const saved = localStorage.getItem('foodcraft_favorite_items');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [cookedRecipes, setCookedRecipes] = useState(() => {
    const saved = localStorage.getItem('foodcraft_cooked_recipes');
    return saved ? JSON.parse(saved) : [];
  });

  const [recentActivity, setRecentActivity] = useState(() => {
    const saved = localStorage.getItem('foodcraft_recent_activity');
    return saved ? JSON.parse(saved) : [];
  });

  const [userProfile, setUserProfile] = useState(() => {
    const token = localStorage.getItem('foodcraft_token');
    const savedUser = localStorage.getItem('foodcraft_user');
    let userObj = null;
    if (savedUser) {
      try {
        userObj = JSON.parse(savedUser);
      } catch {
        userObj = null;
      }
    }
    if (!token) {
      return INITIAL_USER_PROFILE;
    }
    const saved = localStorage.getItem('foodcraft_profile');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.avatar && parsed.avatar.includes('unsplash.com')) {
          parsed.avatar = '';
        }
        if (userObj) {
          parsed.name = parsed.name || userObj.name || '';
          parsed.email = userObj.email || parsed.email || '';
        }
        return parsed;
      } catch {
        return userObj ? { ...INITIAL_USER_PROFILE, name: userObj.name || '', email: userObj.email || '' } : INITIAL_USER_PROFILE;
      }
    }
    return userObj ? { ...INITIAL_USER_PROFILE, name: userObj.name || '', email: userObj.email || '' } : INITIAL_USER_PROFILE;
  });

  const [mealPlan, setMealPlan] = useState(() => {
    const saved = localStorage.getItem('foodcraft_mealplan_v2');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === 7) return parsed;
      } catch (e) {}
    }
    return WEEKLY_MEAL_PLAN;
  });

  const [scannedIngredients, setScannedIngredients] = useState(() => {
    try {
      const saved = localStorage.getItem('foodcraft_scanned_ingredients');
      const parsed = saved ? JSON.parse(saved) : [];
      if (
        Array.isArray(parsed) &&
        parsed.length === 3 &&
        parsed.map((x) => String(x).toLowerCase()).join('|') === 'tomato|onion|bell pepper'
      ) {
        localStorage.removeItem('foodcraft_scanned_ingredients');
        return [];
      }
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');

  // Global sidebar open/close state shared across all pages
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('foodcraft_sidebar_open');
      if (saved !== null) {
        return saved === 'true';
      }
      return window.innerWidth >= 1024;
    }
    return true;
  });

  const toggleSidebar = () => {
    setIsSidebarOpen(prev => {
      const next = !prev;
      try {
        localStorage.setItem('foodcraft_sidebar_open', String(next));
      } catch (e) {}
      return next;
    });
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
    try {
      localStorage.setItem('foodcraft_sidebar_open', 'false');
    } catch (e) {}
  };

  const openSidebar = () => {
    setIsSidebarOpen(true);
    try {
      localStorage.setItem('foodcraft_sidebar_open', 'true');
    } catch (e) {}
  };

  // Auth & MongoDB User State
  const [token, setToken] = useState(() => localStorage.getItem('foodcraft_token') || null);
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('foodcraft_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState(null);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('foodcraft_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem('foodcraft_favorite_items', JSON.stringify(favoriteItems));
    } catch {}
  }, [favoriteItems]);

  useEffect(() => {
    localStorage.setItem('foodcraft_cooked_recipes', JSON.stringify(cookedRecipes));
  }, [cookedRecipes]);

  useEffect(() => {
    localStorage.setItem('foodcraft_recent_activity', JSON.stringify(recentActivity));
  }, [recentActivity]);

  useEffect(() => {
    localStorage.setItem('foodcraft_profile', JSON.stringify(userProfile));
  }, [userProfile]);

  useEffect(() => {
    localStorage.setItem('foodcraft_mealplan_v2', JSON.stringify(mealPlan));
  }, [mealPlan]);

  useEffect(() => {
    localStorage.setItem('foodcraft_scanned_ingredients', JSON.stringify(scannedIngredients));
  }, [scannedIngredients]);

  useEffect(() => {
    if (token) {
      localStorage.setItem('foodcraft_token', token);
    } else {
      localStorage.removeItem('foodcraft_token');
    }
  }, [token]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('foodcraft_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('foodcraft_user');
    }
  }, [currentUser]);

  // Load authenticated user profile from MongoDB on mount
  useEffect(() => {
    if (token) {
      fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => {
          if (data.success && data.user) {
            setCurrentUser(data.user);
            const rawAvatar = data.user.avatar || '';
            const cleanAvatar = (!rawAvatar.includes('unsplash.com')) ? rawAvatar : '';

            if (data.user.profile) {
              setUserProfile(prev => ({ 
                ...prev, 
                name: data.user.name,
                email: data.user.email,
                avatar: cleanAvatar,
                ...data.user.profile 
              }));
            } else {
              setUserProfile(prev => ({ 
                ...prev, 
                name: data.user.name,
                email: data.user.email,
                avatar: cleanAvatar 
              }));
            }
            if (data.user.favorites && data.user.favorites.length > 0) {
              setFavorites(data.user.favorites);
            }
            if (data.user.mealPlan && Object.keys(data.user.mealPlan).length > 0) {
              setMealPlan(data.user.mealPlan);
            }
          } else {
            // Token expired or invalid
            setToken(null);
            setCurrentUser(null);
          }
        })
        .catch(() => {
          // Offline or local mock mode
        });
    }
  }, [token]);

  // Register with MongoDB
  const register = async ({ name, email, password, dietaryType, healthGoals }) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, dietaryType, healthGoals }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Registration failed');
      }
      setToken(data.token);
      setCurrentUser(data.user);
      setUserProfile(prev => ({ 
        ...prev, 
        name: data.user.name, 
        email: data.user.email, 
        ...(data.user.profile || {}) 
      }));
      setAuthLoading(false);
      return { success: true, message: data.message };
    } catch (err) {
      setAuthLoading(false);
      setAuthError(err.message);
      return { success: false, message: err.message };
    }
  };

  // Login with MongoDB (Supports Email or Phone Number)
  const login = async ({ email, identifier, password }) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email: email || identifier, 
          identifier: identifier || email, 
          password 
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Login failed');
      }
      setToken(data.token);
      setCurrentUser(data.user);
      setUserProfile(prev => ({ 
        ...prev, 
        name: data.user.name, 
        email: data.user.email, 
        ...(data.user.profile || {}) 
      }));
      if (data.user.favorites) {
        setFavorites(data.user.favorites);
      }
      if (data.user.mealPlan && Object.keys(data.user.mealPlan).length > 0) {
        setMealPlan(data.user.mealPlan);
      }
      setAuthLoading(false);
      return { success: true, message: data.message };
    } catch (err) {
      setAuthLoading(false);
      setAuthError(err.message);
      return { success: false, message: err.message };
    }
  };

  // Google Sign-In with MongoDB
  const googleLogin = async (payloadOrCredential) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const payload = typeof payloadOrCredential === 'string'
        ? { credential: payloadOrCredential }
        : payloadOrCredential;

      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Google sign-in failed');
      }

      if (data.newUser) {
        // User not in DB → return info so Login page can redirect to Register
        setAuthLoading(false);
        return { success: true, newUser: true, googleUser: data.googleUser, message: data.message };
      }

      // Existing user → login directly
      setToken(data.token);
      setCurrentUser(data.user);
      setUserProfile(prev => ({ 
        ...prev, 
        name: data.user.name, 
        email: data.user.email, 
        ...(data.user.profile || {}) 
      }));
      if (data.user.favorites) {
        setFavorites(data.user.favorites);
      }
      if (data.user.mealPlan && Object.keys(data.user.mealPlan).length > 0) {
        setMealPlan(data.user.mealPlan);
      }
      setAuthLoading(false);
      return { success: true, newUser: false, message: data.message };
    } catch (err) {
      setAuthLoading(false);
      setAuthError(err.message);
      return { success: false, message: err.message };
    }
  };

  // Logout
  const logout = () => {
    setToken(null);
    setCurrentUser(null);
    setUserProfile(INITIAL_USER_PROFILE);
    setFavorites([]);
    localStorage.removeItem('foodcraft_token');
    localStorage.removeItem('foodcraft_user');
    localStorage.removeItem('foodcraft_profile');
    localStorage.removeItem('foodcraft_favorites');
  };

  // Log real user interaction into Recent Activity
  const logActivity = ({ type = 'viewed', title, meta = 'Just now', image = '/images/diet_salad.jpg', link = '/recipes' }) => {
    if (!title) return;
    const entry = {
      id: 'act-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      type,
      title,
      meta,
      image,
      link,
      timestamp: Date.now()
    };
    setRecentActivity(prev => {
      const filtered = prev.filter(p => p.title !== title);
      const updated = [entry, ...filtered].slice(0, 40);
      localStorage.setItem('foodcraft_recent_activity', JSON.stringify(updated));
      return updated;
    });
  };

  // Mark a recipe as cooked
  const markCooked = (recipeOrId) => {
    const isObj = typeof recipeOrId === 'object' && recipeOrId !== null;
    const rId = isObj ? recipeOrId.id : recipeOrId;
    const rTitle = isObj ? recipeOrId.title : 'Recipe';
    const rImg = isObj ? recipeOrId.image : '/images/diet_salad.jpg';

    setCookedRecipes(prev => {
      const existing = prev.find(p => p.id === rId);
      let updated;
      if (existing) {
        updated = prev.map(p => p.id === rId ? { ...p, count: (p.count || 1) + 1, lastCooked: Date.now() } : p);
      } else {
        updated = [...prev, { id: rId, title: rTitle, image: rImg, count: 1, lastCooked: Date.now() }];
      }
      localStorage.setItem('foodcraft_cooked_recipes', JSON.stringify(updated));
      return updated;
    });

    logActivity({
      type: 'cooked',
      title: `Cooked recipe: ${rTitle}`,
      meta: 'Just now',
      image: rImg,
      link: `/recipe/${rId}`
    });
  };

  // Toggle favorite (syncs to MongoDB if logged in)
  const toggleFavorite = async (recipeOrId) => {
    const isObj = typeof recipeOrId === 'object' && recipeOrId !== null;
    const recipeId = isObj ? recipeOrId.id : recipeOrId;
    const recipeTitle = isObj ? recipeOrId.title : null;
    const recipeImg = isObj ? recipeOrId.image : null;

    setFavorites(prev => {
      const isFav = prev.includes(recipeId);
      const next = isFav
        ? prev.filter(id => id !== recipeId)
        : [...prev, recipeId];

      if (!isFav && isObj) {
        setFavoriteItems(metaPrev => ({
          ...metaPrev,
          [recipeId]: {
            id: recipeId,
            title: recipeTitle || 'Saved Recipe',
            time: recipeOrId.time || 20,
            calories: recipeOrId.calories || 0,
            cuisine: recipeOrId.cuisine || '',
            image: recipeImg || '/images/diet_salad.jpg',
          }
        }));
      } else if (isFav) {
        setFavoriteItems(metaPrev => {
          const copy = { ...metaPrev };
          delete copy[recipeId];
          return copy;
        });
      }

      if (!isFav && recipeTitle) {
        logActivity({
          type: 'favorite',
          title: `Added to favourites: ${recipeTitle}`,
          meta: 'Just now',
          image: recipeImg || '/images/diet_salad.jpg',
          link: `/recipe/${recipeId}`
        });
      }
      return next;
    });

    if (token) {
      try {
        await fetch('/api/auth/favorites/toggle', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ recipeId })
        });
      } catch (err) {
        console.warn('Could not sync favorite to MongoDB:', err);
      }
    }
  };

  const isFavorite = (recipeId) => favorites.includes(recipeId);

  // Update profile & avatar (syncs to MongoDB if logged in)
  const updateProfile = async (newProfileData) => {
    setUserProfile(prev => ({ ...prev, ...newProfileData }));

    if (token) {
      try {
        const { avatar, name, phone, ...profileFields } = newProfileData;
        const res = await fetch('/api/auth/profile', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ 
            avatar,
            name,
            phone,
            profile: profileFields 
          })
        });
        const data = await res.json();
        if (data.success && data.user) {
          setCurrentUser(data.user);
          setUserProfile(prev => ({
            ...prev,
            name: data.user.name,
            email: data.user.email,
            avatar: (!data.user.avatar || data.user.avatar.includes('unsplash.com')) ? prev.avatar : data.user.avatar,
            ...(data.user.profile || {})
          }));
          return { success: true, user: data.user };
        }
      } catch (err) {
        console.warn('Could not sync profile to MongoDB:', err);
      }
    }
  };

  // Save customized meal plan to MongoDB
  const saveMealPlan = async (newPlan) => {
    setMealPlan(newPlan);

    if (token) {
      try {
        await fetch('/api/auth/mealplan', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ mealPlan: newPlan })
        });
      } catch (err) {
        console.warn('Could not sync meal plan to MongoDB:', err);
      }
    }
  };

  const addScannedIngredient = (item) => {
    const trimmed = item.trim();
    if (trimmed && !scannedIngredients.includes(trimmed)) {
      setScannedIngredients(prev => [...prev, trimmed]);
    }
  };

  const removeScannedIngredient = (item) => {
    setScannedIngredients(prev => prev.filter(i => i !== item));
  };

  const resetScannedIngredients = () => {
    setScannedIngredients([]);
  };

  return (
    <FoodCraftContext.Provider value={{
      recipes,
      setRecipes,
      favorites,
      favoriteItems,
      isFavorite,
      toggleFavorite,
      cookedRecipes,
      setCookedRecipes,
      markCooked,
      recentActivity,
      setRecentActivity,
      logActivity,
      userProfile,
      setUserProfile,
      updateProfile,
      mealPlan,
      setMealPlan,
      saveMealPlan,
      scannedIngredients,
      setScannedIngredients,
      addScannedIngredient,
      removeScannedIngredient,
      resetScannedIngredients,
      searchQuery,
      setSearchQuery,
      activeFilter,
      setActiveFilter,
      // Global sidebar navigation
      isSidebarOpen,
      setIsSidebarOpen,
      toggleSidebar,
      closeSidebar,
      openSidebar,
      // Auth state & methods
      currentUser,
      setCurrentUser,
      token,
      setToken,
      authLoading,
      authError,
      register,
      login,
      logout,
      googleLogin,
    }}>
      {children}
    </FoodCraftContext.Provider>
  );
}

export function useFoodCraft() {
  const context = useContext(FoodCraftContext);
  if (!context) {
    throw new Error('useFoodCraft must be used within FoodCraftProvider');
  }
  return context;
}
