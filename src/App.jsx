// src/App.jsx
import React, { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// 🔀 Lazy-loaded Components
const About = lazy(() => import("./components/About"));
const Contact = lazy(() => import("./components/Contact"));
const Experience = lazy(() => import("./components/Experience"));
const Hero = lazy(() => import("./components/Hero"));
const Navbar = lazy(() => import("./components/Navbar"));
const Tech = lazy(() => import("./components/Tech"));
const Works = lazy(() => import("./components/Works"));
const Designs = lazy(() => import("./components/Designs"));
const MediaSocial = lazy(() => import("./components/MediaSocial"));
const DesignGallery = lazy(() => import("./components/DesignGallery"));

// 🧩 Non-lazy (small component)
import Footer from "./components/Footer";
import LetterGlitch from "./components/LetterGlitch";

// ⏳ Optional fancy loader
const Loader = () => (
  <div className="min-h-screen flex items-center justify-center text-white text-lg animate-pulse">
    Loading sections...
  </div>
);

// ⛳ HomePage Route
const HomePage = () => (
  <Suspense fallback={<Loader />}>
    <div>
      <Hero />
    </div>
    <About />
    <Tech />
    <Works />
    <Designs gradientColor="rgba(255,255,255,0.05)" />
    <MediaSocial />
    <Experience />
    <div className="relative z-0">
      <Contact />
      <Footer />
    </div>
  </Suspense>
);

// 🖼️ Full Design Gallery Route
const DesignGalleryPage = () => (
  <Suspense fallback={<Loader />}>
    <DesignGallery />
    <Footer />
  </Suspense>
);

// 🚀 Main App
const App = () => {
  return (
    <BrowserRouter>
      <div className="fixed inset-0 w-full h-full -z-50 pointer-events-none">
        <LetterGlitch
          glitchSpeed={50}
          centerVignette={true}
          outerVignette={true}
          smooth={true}
        />
      </div>
      <div className="relative z-0 min-h-screen bg-black/50">
        <Suspense fallback={<Loader />}>
          <Navbar />
        </Suspense>
        <Routes>
          <Route path="/" element={<HomePage />} />
          {/* Old standalone pages now redirect to their home-page sections */}
          <Route path="/projects" element={<Navigate to="/#projects" replace />} />
          <Route path="/designs" element={<Navigate to="/#designs" replace />} />
          <Route path="/designs/gallery" element={<DesignGalleryPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
};

export default App;
