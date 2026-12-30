// src/components/Sidebar.jsx
import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  User,
  Heart, 
  Calendar, 
  History, 
  Settings, 
  HelpCircle, 
  LogOut, 
  X, 
  Utensils,
  ChefHat
} from 'lucide-react';
import { useFoodCraft } from '../context/FoodCraftContext';
import './Sidebar.css';

export default function Sidebar({ isOpen: propIsOpen, onClose: propOnClose, docked = true }) {
  const { favorites, logout, token, currentUser, isSidebarOpen, closeSidebar } = useFoodCraft();
  const isOpen = propIsOpen !== undefined ? propIsOpen : isSidebarOpen;
  const onClose = propOnClose || closeSidebar;
  const navigate = useNavigate();
  const location = useLocation();
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);

  const handleNavClick = (path) => {
    navigate(path);
    if (onClose) onClose();
  };

  const handleLogout = () => {
    if (logout) {
      logout();
    } else {
      localStorage.removeItem('foodcraft_token');
      localStorage.removeItem('foodcraft_user');
      window.location.reload();
    }
    if (onClose) onClose();
    navigate('/');
  };

  const navItems = [
    {
      id: 'account',
      label: 'Your Account',
      icon: User,
      path: '/profile',
      action: () => handleNavClick('/profile')
    },
    {
      id: 'favourites',
      label: 'Favourites',
      icon: Heart,
      path: '/favorites',
      badge: favorites.length > 0 ? favorites.length : null,
      action: () => handleNavClick('/favorites')
    },
    {
      id: 'diet-plan',
      label: 'Diet Plan',
      icon: Calendar,
      path: '/diet-plan',
      action: () => handleNavClick('/diet-plan')
    },
    {
      id: 'meal-planner',
      label: 'Meal Planner',
      icon: Utensils,
      path: '/meal-planner',
      action: () => handleNavClick('/meal-planner')
    },
    {
      id: 'recent-activity',
      label: 'Recent Activity',
      icon: History,
      path: '/recent-activity',
      action: () => handleNavClick('/recent-activity')
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: Settings,
      action: () => {
        setShowSettingsModal(true);
      }
    },
    {
      id: 'help',
      label: 'Help & Support',
      icon: HelpCircle,
      action: () => {
        setShowHelpModal(true);
      }
    }
  ];

  return (
    <>
      {/* Backdrop */}
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden={!isOpen}
      />

      <aside className={`foodcraft-sidebar ${isOpen ? 'open' : ''}`} id="foodcraft-left-sidebar">
        {/* Top Logo & Branding */}
        <div className="sidebar-header">
          <div
            className="sidebar-brand-wrapper"
            onClick={() => {
              navigate('/');
              if (onClose) onClose();
            }}
            title="Go to Home"
          >
            <div className="sidebar-logo-icon">
              <ChefHat size={26} className="chef-icon" />
              <span className="leaf-accent">🌿</span>
            </div>
            <div className="sidebar-brand-name">
              <span className="brand-food">Food</span>
              <span className="brand-craft">Craft</span>
            </div>
          </div>

          <button
            type="button"
            className="sidebar-close-x-btn"
            onClick={onClose}
            aria-label="Close Sidebar"
            title="Close Sidebar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Menu List */}
        <nav className="sidebar-menu">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isItemActive = item.path && (
              location.pathname === item.path || 
              (item.path === '/diet-plan' && location.pathname === '/meal-plan') ||
              (item.path === '/profile' && location.pathname === '/account')
            );

            return (
              <button
                key={item.id}
                className={`sidebar-menu-item ${isItemActive ? 'active' : ''}`}
                onClick={item.action}
                id={`sidebar-nav-${item.id}`}
              >
                <div className="item-icon-wrapper">
                  <Icon size={20} className="menu-icon" />
                </div>
                <span className="item-label">{item.label}</span>
                {item.badge && <span className="item-badge">{item.badge}</span>}
              </button>
            );
          })}

          {/* Logout Action (or Login if logged out) */}
          {token || currentUser ? (
            <button
              className="sidebar-menu-item sidebar-logout-item"
              onClick={handleLogout}
              id="sidebar-nav-logout"
            >
              <div className="item-icon-wrapper">
                <LogOut size={20} className="menu-icon text-red" />
              </div>
              <span className="item-label">Logout</span>
            </button>
          ) : (
            <button
              className="sidebar-menu-item sidebar-login-item"
              onClick={() => { navigate('/login'); if (onClose) onClose(); }}
              id="sidebar-nav-login"
            >
              <div className="item-icon-wrapper">
                <Utensils size={20} className="menu-icon" />
              </div>
              <span className="item-label">Sign In</span>
            </button>
          )}
        </nav>

        {/* Bottom Banner: Good Food. Good Mood! 💚 */}
        <div className="sidebar-bottom-banner">
          <div className="bottom-banner-content">
            <span className="mood-tagline">Good Food.</span>
            <span className="mood-tagline">Good Mood! 💚</span>
          </div>
          <div className="bottom-leaf-decor">
            <svg viewBox="0 0 120 60" className="decor-wave-svg" fill="none">
              <path
                d="M0 25 C30 10, 70 40, 120 20 L120 60 L0 60 Z"
                fill="rgba(22, 163, 74, 0.15)"
              />
            </svg>
            <span className="decor-leaf">🌿</span>
          </div>
        </div>
      </aside>

      {/* Settings Modal */}
      {showSettingsModal && (
        <div className="sidebar-modal-overlay" onClick={() => setShowSettingsModal(false)}>
          <div className="sidebar-modal-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Settings</h3>
              <button className="modal-close" onClick={() => setShowSettingsModal(false)}><X size={18} /></button>
            </div>
            <div className="modal-body">
              <div className="setting-row">
                <div>
                  <h4>Fridge Photo Scanner</h4>
                  <p>Instant pantry &amp; ingredient detection from photos</p>
                </div>
                <span className="status-badge-active">Active</span>
              </div>
              <div className="setting-row">
                <div>
                  <h4>Recipe Library</h4>
                  <p>Curated regional, healthy &amp; daily home-style dishes</p>
                </div>
                <span className="status-badge-active">Active</span>
              </div>
              <div className="setting-row">
                <div>
                  <h4>Measurement Units</h4>
                  <p>Metric (grams, ml, kg)</p>
                </div>
                <span className="setting-value">Metric</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Help & Support Modal */}
      {showHelpModal && (
        <div className="sidebar-modal-overlay" onClick={() => setShowHelpModal(false)}>
          <div className="sidebar-modal-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Help & Culinary Support</h3>
              <button className="modal-close" onClick={() => setShowHelpModal(false)}><X size={18} /></button>
            </div>
            <div className="modal-body">
              <div className="faq-item">
                <h4>📸 How does Photo Ingredient Detection work?</h4>
                <p>Upload a photo of your open fridge, cutting board, or grocery basket. FoodCraft identifies your food items and suggests matching recipes right away.</p>
              </div>
              <div className="faq-item">
                <h4>🥗 How does Diet Plan Recommendation work?</h4>
                <p>Choose your diet preference (Veg, Vegan, Keto, Gym High-Protein) and target calorie goal. FoodCraft builds balanced meals tailored to your needs.</p>
              </div>
              <div className="faq-item">
                <h4>✉️ Need Direct Assistance?</h4>
                <p>Email our chef support team at <strong>foodcraft975@gmail.com</strong>.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
