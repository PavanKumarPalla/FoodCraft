// src/components/BottomNav.jsx
import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, HeartPulse, Camera, Calendar, User, LogIn } from 'lucide-react';
import { useFoodCraft } from '../context/FoodCraftContext';
import './BottomNav.css';

export default function BottomNav() {
  const { token, currentUser } = useFoodCraft();
  const isLoggedIn = Boolean(token && currentUser);

  return (
    <div className="bottom-nav-container">
      <nav className="bottom-nav">
        {/* Home */}
        <NavLink 
          to="/" 
          end
          className={({ isActive }) => `bottom-tab ${isActive ? 'active' : ''}`}
          id="mobile-tab-home"
        >
          <div className="tab-icon-wrapper">
            <Home size={20} />
          </div>
          <span className="tab-label">Home</span>
        </NavLink>

        {/* Diet Plan */}
        <NavLink 
          to="/diet-plan" 
          className={({ isActive }) => `bottom-tab ${isActive ? 'active' : ''}`}
          id="mobile-tab-diet"
        >
          <div className="tab-icon-wrapper">
            <HeartPulse size={20} />
          </div>
          <span className="tab-label">Diet Plan</span>
        </NavLink>

        {/* Center Prominent Scan Button */}
        <NavLink 
          to="/scan" 
          className={({ isActive }) => `bottom-tab bottom-tab-center ${isActive ? 'active' : ''}`}
          id="mobile-tab-scan"
        >
          <div className="center-button-glow">
            <Camera size={23} />
          </div>
          <span className="tab-label-center">Scan</span>
        </NavLink>

        {/* Meal Planner */}
        <NavLink 
          to="/meal-planner" 
          className={({ isActive }) => `bottom-tab ${isActive ? 'active' : ''}`}
          id="mobile-tab-plan"
        >
          <div className="tab-icon-wrapper">
            <Calendar size={20} />
          </div>
          <span className="tab-label">Planner</span>
        </NavLink>

        {/* Profile / Sign In */}
        {isLoggedIn ? (
          <NavLink 
            to="/profile" 
            className={({ isActive }) => `bottom-tab ${isActive ? 'active' : ''}`}
            id="mobile-tab-profile"
          >
            <div className="tab-icon-wrapper">
              <User size={22} />
            </div>
            <span className="tab-label">Profile</span>
          </NavLink>
        ) : (
          <NavLink 
            to="/login" 
            className={({ isActive }) => `bottom-tab ${isActive ? 'active' : ''}`}
            id="mobile-tab-login"
          >
            <div className="tab-icon-wrapper">
              <LogIn size={22} />
            </div>
            <span className="tab-label">Sign In</span>
          </NavLink>
        )}
      </nav>
    </div>
  );
}
