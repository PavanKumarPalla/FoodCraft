// src/pages/RecentActivity.jsx
import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  History,
  ChefHat,
  Heart,
  Calendar,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { useFoodCraft } from '../context/FoodCraftContext';
import './RecentActivity.css';

export default function RecentActivity() {
  const { recentActivity, favorites } = useFoodCraft();
  const navigate = useNavigate();

  const activities = Array.isArray(recentActivity) ? recentActivity : [];

  const recipesViewedCount = useMemo(
    () => activities.filter((a) => a.type === 'viewed').length,
    [activities]
  );

  const favCount = Array.isArray(favorites) ? favorites.length : 0;

  const dietPlanCount = useMemo(() => {
    try {
      const savedCustom = localStorage.getItem('foodcraft_custom_diet_plans');
      const customArr = savedCustom ? JSON.parse(savedCustom) : [];
      return 1 + (Array.isArray(customArr) ? customArr.length : 0);
    } catch {
      return 1;
    }
  }, []);

  return (
    <div className="referral-page-layout activity-page-container">
      {/* Main Right Content */}
      <div className="referral-main-content">
        {/* Header Hero Banner */}
        <div className="activity-hero-banner">
          <div className="activity-hero-info">
            <div className="activity-icon-badge">
              <History size={26} className="text-white" />
            </div>
            <div>
              <h1 className="activity-hero-title">Recent Activity</h1>
              <p className="activity-hero-subtitle">Your recent interactions and activity history.</p>
            </div>
          </div>

          <div className="activity-decor-leaf">
            <span className="decor-leaf-watermark">🌿</span>
          </div>
        </div>

        {/* Content Layout: 2 Columns (Timeline + Quick Stats) */}
        <div className="activity-layout-grid">
          {/* Left Column: Timeline Card */}
          <div className="activity-timeline-card">
            {activities.length > 0 ? (
              <div className="timeline-items-list">
                {activities.map((item, index) => {
                  const label =
                    item.label ||
                    (item.type === 'viewed'
                      ? 'Viewed recipe:'
                      : item.type === 'favorite'
                        ? 'Added to favourites:'
                        : item.type === 'diet_plan'
                          ? 'Updated diet plan:'
                          : item.type === 'completed'
                            ? 'Completed Diet Plan:'
                            : item.type === 'cooked'
                              ? 'Cooked recipe:'
                              : 'Action:');

                  return (
                    <div
                      key={item.id || index}
                      className="timeline-item"
                      onClick={() => item.link && navigate(item.link)}
                    >
                      {/* Left node with vertical connecting line */}
                      <div className="timeline-node-track">
                        <div className="timeline-node-circle" />
                        {index < activities.length - 1 && <div className="timeline-connector-line" />}
                      </div>

                      {/* Timeline Item Content */}
                      <div className="timeline-item-content">
                        <img
                          src={item.image || '/images/diet_salad.jpg'}
                          alt={item.title}
                          className="timeline-thumbnail"
                          onError={(e) => {
                            e.currentTarget.src = '/images/diet_salad.jpg';
                          }}
                        />

                        <div className="timeline-text-wrapper">
                          <span className="timeline-action-label">{label}</span>{' '}
                          <span className="timeline-action-title">{item.title}</span>
                        </div>

                        <div className="timeline-meta-wrapper">
                          <span className="timeline-time-text">{item.meta || item.time || 'Recently'}</span>
                          <ChevronRight size={18} className="timeline-chevron" />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: '#64748b' }}>
                <History size={36} style={{ marginBottom: '0.6rem', opacity: 0.6 }} />
                <h3 style={{ margin: '0 0 0.35rem', color: '#0f172a' }}>No activity yet</h3>
                <p style={{ margin: '0 0 1rem', fontSize: '0.9rem' }}>
                  Recipes you view, favourite, or add to your diet plan will appear here.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/explore')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.55rem 1.15rem',
                    borderRadius: '999px',
                    background: '#15803d',
                    color: '#ffffff',
                    border: 'none',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <Sparkles size={16} />
                  <span>Explore Recipes</span>
                </button>
              </div>
            )}
          </div>

          {/* Right Column: Quick Stats Card */}
          <div className="activity-stats-card">
            <h2 className="stats-card-title">Quick Stats</h2>

            <div className="stats-list">
              {/* Stat 1: Recipes Viewed */}
              <div className="quick-stat-row">
                <div className="stat-icon-circle stat-green">
                  <ChefHat size={26} className="text-forest-green" />
                </div>
                <div className="stat-info">
                  <span className="stat-number">{recipesViewedCount}</span>
                  <span className="stat-label">Recipes Viewed</span>
                </div>
              </div>

              {/* Stat 2: Favourite Recipes */}
              <div className="quick-stat-row">
                <div className="stat-icon-circle stat-red">
                  <Heart size={26} fill="#ef4444" color="#ef4444" />
                </div>
                <div className="stat-info">
                  <span className="stat-number">{favCount}</span>
                  <span className="stat-label">Favourite Recipes</span>
                </div>
              </div>

              {/* Stat 3: Diet Plans */}
              <div className="quick-stat-row">
                <div className="stat-icon-circle stat-orange">
                  <Calendar size={26} className="text-orange" />
                </div>
                <div className="stat-info">
                  <span className="stat-number">{dietPlanCount}</span>
                  <span className="stat-label">Diet Plans</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
