import React, { useState, useEffect, useRef, useMemo } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import logo from "../assets/logo.webp";
import { styles } from "../styles";
import { menu, close } from "../assets";
import { navLinks } from "../constants";
import PillNav from "./PillNav";

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [active, setActive] = useState("");
  const [toggle, setToggle] = useState(false);
  const [showNavbar, setShowNavbar] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const lastScrollY = useRef(0);
  const ticking = useRef(false);

  // Scroll handling: one passive listener, throttled to animation frames,
  // and React state only updates when a value actually changes.
  useEffect(() => {
    const update = () => {
      ticking.current = false;
      const y = window.scrollY;
      const show = y < lastScrollY.current || y < 100;
      lastScrollY.current = y;
      setShowNavbar((prev) => (prev === show ? prev : show));
      setScrolled((prev) => (prev === y > 100 ? prev : y > 100));
      if (y < 100 && location.pathname === "/") {
        setActive((prev) => (prev === "" ? prev : ""));
      }
    };
    const onScroll = () => {
      if (ticking.current) return;
      ticking.current = true;
      requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [location.pathname]);

  useEffect(() => {
    if (location.pathname === "/" && active !== "") {
      setActive("");
    }
  }, [location.pathname]);

  useEffect(() => {
    if (location.pathname !== "/") return;

    const sectionIds = navLinks.map((nav) => nav.id);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        });
      },
      { rootMargin: "0px 0px -50% 0px", threshold: 0.3 }
    );

    sectionIds.forEach((id) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });

    return () => {
      sectionIds.forEach((id) => {
        const section = document.getElementById(id);
        if (section) observer.unobserve(section);
      });
    };
  }, [location.pathname]);

  // When arriving on the home page with a hash (e.g. /#designs from the
  // gallery page), wait for the lazy-loaded section to render, then scroll.
  useEffect(() => {
    if (location.pathname !== "/" || !location.hash) return;
    const id = decodeURIComponent(location.hash.slice(1));
    let tries = 0;
    const timer = setInterval(() => {
      const section = document.getElementById(id);
      if (section || ++tries > 40) {
        clearInterval(timer);
        section?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 100);
    return () => clearInterval(timer);
  }, [location.pathname, location.hash, location.key]);

  const handleNavClick = (id) => {
    setActive(id);
    setToggle(false);

    if (location.pathname !== "/") {
      navigate(`/#${id}`);
    } else {
      const section = document.getElementById(id);
      section?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // Keep the latest click handler in a ref so the items array below can stay
  // referentially stable. PillNav rebuilds its GSAP timelines (and replays its
  // intro animation) whenever `items` changes, so a new array per render was
  // causing heavy re-work on every scroll.
  const navClickRef = useRef(handleNavClick);
  navClickRef.current = handleNavClick;

  const pillItems = useMemo(
    () =>
      navLinks.map((nav) => ({
        href: `/#${nav.id}`,
        label: nav.title,
        onClick: (e) => {
          e.preventDefault();
          navClickRef.current(nav.id);
        },
      })),
    []
  );

  return (
    <nav
      className={`
        ${styles.paddingX}
        w-full flex items-center py-4 fixed top-0 z-[100]
        transition-[transform,background-color] duration-300 ease-in-out
        ${showNavbar ? "translate-y-0" : "-translate-y-[120%]"}
        ${scrolled ? "bg-primary/90 shadow-lg" : "bg-transparent"}
      `}
    >
      <div className="w-full flex justify-center items-center max-w-7xl mx-auto">
        <PillNav
          logo={logo}
          logoAlt="Sanjay Nesan Logo"
          items={pillItems}
          activeHref={`/#${active}`}
          baseColor="#e2e8f0"
          pillColor="#090325"
          hoveredPillTextColor="#000000"
          pillTextColor="#aaa6c3"
          className="border border-white/10 shadow-xl"
        />
      </div>
    </nav>
  );
};

export default Navbar;
