import React, { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCode,
  faPalette,
  faRobot,
  faBrain,
  faRocket,
  faBullhorn,
  faHashtag,
} from "@fortawesome/free-solid-svg-icons";

import { styles } from "../styles";
import ProfileCard from "./ProfileCard";
import myAvatar from "../assets/me.webp";
import logo from "../assets/logo.webp";
import heroBg from "../assets/herobg.webp";
import DecryptedText from "./DecryptedText";

// Typewriter lives in its own component so its frequent state updates
// re-render only this <p>, not the whole hero (profile card, decrypt text...).
const TYPEWRITER_TEXTS = [
  "🧠 I don’t just build apps — I engineer experiences.",
  "🎯 Design sharp. Code sharper.",
  "📐 Every pixel, every line — with purpose.",
  "🚀 React. FastAPI. Tailwind. TypeScript.",
  "🎨 UI/UX • Motion • Brand Identity • Speed",
  "📣 Content • Campaigns • Community",
  "📱 Social media that people stop scrolling for.",
  "🎬 Head of ATOM Media • Church Media Lead",
];

const Typewriter = React.memo(() => {
  const [currentText, setCurrentText] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const current = TYPEWRITER_TEXTS[currentIndex];
    let delay = isDeleting ? 50 : 100;
    if (!isDeleting && currentText.length === current.length) delay = 2000;

    const timeout = setTimeout(() => {
      if (!isDeleting) {
        if (currentText.length < current.length) {
          setCurrentText(current.substring(0, currentText.length + 1));
        } else {
          setIsDeleting(true);
        }
      } else if (currentText.length > 0) {
        setCurrentText(current.substring(0, currentText.length - 1));
      } else {
        setIsDeleting(false);
        setCurrentIndex((prev) => (prev + 1) % TYPEWRITER_TEXTS.length);
      }
    }, delay);

    return () => clearTimeout(timeout);
  }, [currentText, currentIndex, isDeleting]);

  return (
    <p className="text-sm text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-pink-400 font-mono mt-3 mb-6 min-h-[24px]">
      {currentText}
    </p>
  );
});

const Hero = () => {
  return (
    <section
      className="relative w-full h-screen mx-auto overflow-hidden"
      id="hero"
      aria-label="Hero Banner"
    >
      {/* Overlay */}
      

      <div className="absolute inset-0 top-[160px] max-w-7xl mx-auto px-5 sm:px-10 flex flex-col lg:flex-row items-center justify-center gap-12 z-10">

        {/* Profile Card */}
        <div className="relative transform scale-[0.85] md:scale-100 transition-transform duration-300">
          <ProfileCard
            avatarUrl={myAvatar}
            iconUrl="/assets/icon.png"
            grainUrl="/assets/grain.png"
            miniAvatarUrl={logo}
            name="Sanjay Nesan J"
            title="Developer • Media Lead • Designer"
            handle="sanjuu"
            status="Online"
            contactText="Let's Connect"
            onContactClick={() => (window.location.href = "#contact")}
          />
        </div>

        {/* Hero Text */}
        <div className="text-center lg:text-left mt-10 lg:mt-0 max-w-xl px-2 sm:px-0">
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-[2.5rem] xl:text-[2.75rem] font-bold text-white leading-snug tracking-tight break-words">
            <DecryptedText
              text="WELCOME TO THE FUTURE"
              animateOn="view"
              revealDirection="start"
              sequential
              useOriginalCharsOnly={false}
              speed={30}
              maxIterations={12}
            />{" "}
            <span className="whitespace-nowrap">
              <DecryptedText
                text="OF"
                animateOn="view"
                revealDirection="start"
                sequential
                useOriginalCharsOnly={false}
                speed={30}
                maxIterations={12}
              />{" "}
              <span className="bg-gradient-to-r from-[#4c75f2] via-[#8e44ec] to-[#c471f5] text-transparent bg-clip-text font-extrabold tracking-wider inline-block">
                <DecryptedText
                  text="TECHNOLOGIAA"
                  animateOn="view"
                  revealDirection="start"
                  sequential
                  useOriginalCharsOnly={false}
                  speed={40}
                  maxIterations={15}
                />
              </span>
            </span>
          </h1>

          <p className="text-gray-300 mt-4 text-sm sm:text-base">
            I build, brand & broadcast — crafting fast, functional code, clean
            design, and social media content that connects. A full-stack
            developer, media team lead, and visual storyteller blending art & logic.
          </p>

          <Typewriter />

          <div className="flex gap-6 text-[#f02d5a] text-xl sm:text-2xl justify-center sm:justify-start mb-6">
            <FontAwesomeIcon icon={faCode} title="Full-Stack Developer" />
            <FontAwesomeIcon icon={faPalette} title="Graphic Design" />
            <FontAwesomeIcon icon={faHashtag} title="Social Media Management" />
            <FontAwesomeIcon icon={faBullhorn} title="Digital Media & Promotion" />
            <FontAwesomeIcon icon={faRobot} title="AI Enthusiast" />
            <FontAwesomeIcon icon={faBrain} title="Machine Learning" />
            <FontAwesomeIcon icon={faRocket} title="Creative Vision" />
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
            <a
              href="#projects"
              className="group relative inline-flex items-center justify-center px-7 py-3 font-semibold text-white backdrop-blur-sm bg-gradient-to-r from-blue-600/60 to-purple-700/60 border border-white/20 rounded-full shadow-lg transition duration-300 ease-in-out hover:backdrop-blur-lg hover:bg-white/10 hover:scale-105 active:scale-100"
              aria-label="View Projects"
            >
              <span className="absolute inset-0 w-full h-full rounded-full bg-white/10 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-all duration-500 ease-in-out pointer-events-none" />
              <span className="relative z-10 flex items-center gap-2 tracking-wide">
                View My Work
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
