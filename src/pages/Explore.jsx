// src/pages/Explore.jsx
import React from 'react';
import { Compass } from 'lucide-react';
import ExploreSections from '../components/ExploreSections';
import './Explore.css';

export default function Explore() {
  return (
    <div className="explore-page page-wrapper">
      {/* Header */}
      <div className="explore-header animate-fade-in">
        <div className="explore-badge">
          <Compass size={15} />
          <span>Global Cuisines &amp; Specialized Diets</span>
        </div>
        <h1 className="explore-title">Explore Culinary Universes</h1>
        <p className="explore-subtitle">
          Browse through authentic regional cuisines, fitness-focused high protein meals, diabetic-friendly dishes, and quick evening snacks.
        </p>
      </div>

      <ExploreSections />
    </div>
  );
}
