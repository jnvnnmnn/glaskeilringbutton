import { useEffect, useState, useCallback } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const RingButtons = () => {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [autoAnimationIndex, setAutoAnimationIndex] = useState(null);

  const ringData = [
    { id: 1, text: "KONSTRUKTION &\nENTWICKLUNG" },
    { id: 2, text: "FERTIGUNGS\nMÖGLICHKEITEN" },
    { id: 3, text: "PORTFOLIO" }
  ];

  const triggerAutoAnimation = useCallback(() => {
    ringData.forEach((_, index) => {
      setTimeout(() => {
        setAutoAnimationIndex(index);
        setTimeout(() => setAutoAnimationIndex(null), 3000);
      }, index * 1200);
    });
  }, []);

  useEffect(() => {
    let timeout;
    let isVisible = true;

    const resetTimer = () => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        if (isVisible) triggerAutoAnimation();
      }, 8000);
    };

    const handleVisibilityChange = (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !isVisible) {
          isVisible = true;
          resetTimer();
        } else if (!entry.isIntersecting) {
          isVisible = false;
        }
      });
    };

    const handleUserActivity = () => resetTimer();

    // Set up intersection observer
    const observer = new IntersectionObserver(handleVisibilityChange, { threshold: 0.1 });
    const container = document.querySelector('.ring-container');
    if (container) observer.observe(container);

    // Set up event listeners
    document.addEventListener('mousemove', handleUserActivity);
    document.addEventListener('keydown', handleUserActivity);
    document.addEventListener('scroll', handleUserActivity);
    document.addEventListener('touchstart', handleUserActivity);

    // Start initial timer
    resetTimer();

    return () => {
      clearTimeout(timeout);
      observer.disconnect();
      document.removeEventListener('mousemove', handleUserActivity);
      document.removeEventListener('keydown', handleUserActivity);
      document.removeEventListener('scroll', handleUserActivity);
      document.removeEventListener('touchstart', handleUserActivity);
    };
  }, [triggerAutoAnimation]);

  const handleMouseEnter = (index) => setHoveredIndex(index);
  const handleMouseLeave = () => setHoveredIndex(null);

  return (
    <div className="ring-container">
      <div className="ring-grid">
        {ringData.map((ring, index) => (
          <div
            key={ring.id}
            className={`ring-wrapper ${
              hoveredIndex === index || autoAnimationIndex === index ? 'active' : ''
            }`}
            onMouseEnter={() => handleMouseEnter(index)}
            onMouseLeave={handleMouseLeave}
          >
            <div className="ring-content">
              <svg 
                className="ring-svg" 
                viewBox="0 0 600 600" 
                preserveAspectRatio="xMidYMid meet"
              >
                <defs>
                  <linearGradient id={`fillGradient${ring.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="rgba(0, 255, 255, 0.9)" />
                    <stop offset="50%" stopColor="rgba(0, 150, 255, 0.8)" />
                    <stop offset="100%" stopColor="rgba(255, 255, 255, 0.9)" />
                  </linearGradient>
                  <linearGradient id={`glowGradient${ring.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="rgba(0, 255, 255, 1)" />
                    <stop offset="50%" stopColor="rgba(0, 200, 255, 1)" />
                    <stop offset="100%" stopColor="rgba(255, 255, 255, 1)" />
                  </linearGradient>
                  <filter id={`glow${ring.id}`}>
                    <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                    <feMerge> 
                      <feMergeNode in="coloredBlur"/>
                      <feMergeNode in="SourceGraphic"/>
                    </feMerge>
                  </filter>
                </defs>
                
                {/* Background rings */}
                <circle className="background-ring" cx="300" cy="300" r="130" />
                <circle className="background-ring" cx="300" cy="300" r="100" />
                
                {/* Animated fill ring */}
                <circle 
                  className="fill-ring" 
                  cx="300" 
                  cy="300" 
                  r="115" 
                  stroke={`url(#fillGradient${ring.id})`}
                  filter={`url(#glow${ring.id})`}
                />
                
                {/* Outer glow ring */}
                <circle 
                  className="outer-glow-ring" 
                  cx="300" 
                  cy="300" 
                  r="130" 
                  stroke={`url(#glowGradient${ring.id})`}
                />
              </svg>
              
              {/* Centered text */}
              <div className="center-text">
                {ring.text.split('\n').map((line, idx) => (
                  <div key={idx} className="text-line">{line}</div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const Home = () => {
  const helloWorldApi = async () => {
    try {
      const response = await axios.get(`${API}/`);
      console.log(response.data.message);
    } catch (e) {
      console.error(e, `errored out requesting / api`);
    }
  };

  useEffect(() => {
    helloWorldApi();
  }, []);

  return <RingButtons />;
};

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />}>
            <Route index element={<Home />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;