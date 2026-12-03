import React from "react";
import { motion } from "framer-motion";
import { styles } from "../styles";
import { SectionWrapper } from "../hoc";
import DecryptedText from "./DecryptedText";
import { mediaRoles, mediaCompetencies, strengths } from "../constants";

const GRADIENT_TEXT =
  "bg-gradient-to-r from-[#4c75f2] via-[#8e44ec] to-[#c471f5] text-transparent bg-clip-text";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.6, delay, ease: "easeOut" },
});

// 🏷️ Role card — same gradient-border card as About
const RoleCard = ({ role, org, date, logos, logoBg = "#ffffff", index }) => (
  <motion.div
    {...fadeUp(index * 0.12)}
    whileHover={{ y: -4 }}
    className="green-pink-gradient p-[1px] rounded-[20px] shadow-card transition-shadow duration-300 hover:shadow-[0_0_40px_rgba(191,97,255,0.3)]"
  >
    <div className="bg-tertiary rounded-[20px] px-5 py-5 sm:px-6 sm:py-8 h-full flex flex-row sm:flex-col items-center gap-4 sm:gap-0 text-left sm:text-center">
      <div className="flex -space-x-3 shrink-0">
        {logos.map((logo, i) => (
          <span
            key={i}
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center ring-4 ring-tertiary overflow-hidden"
            style={{ background: logoBg }}
          >
            <img src={logo} alt={`${org} logo`} loading="lazy" decoding="async" className="w-[78%] h-[78%] object-contain" />
          </span>
        ))}
      </div>
      <div className="min-w-0">
        <h3 className="text-white text-base sm:text-lg font-semibold sm:mt-5">{role}</h3>
        <p className={`${GRADIENT_TEXT} font-extrabold tracking-wide`}>{org}</p>
        <p className="text-secondary text-xs mt-1 sm:mt-2">{date}</p>
      </div>
    </div>
  </motion.div>
);

// 📣 Media & Social Section
const MediaSocial = () => {
  return (
    <div className="w-full relative isolate">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[50%] h-[40%] bg-[#8e44ec]/15 blur-[120px] -z-10 rounded-full pointer-events-none" />

      {/* Heading */}
      <p className={`${styles.sectionSubText} text-center`}>Social Media • Digital Media</p>
      <h2 className={`${styles.sectionHeadText} text-center`}>
        <DecryptedText
          text="Media & Social"
          animateOn="view"
          revealDirection="center"
          sequential
          useOriginalCharsOnly={false}
          speed={40}
          maxIterations={15}
        />
      </h2>

      <motion.p
        {...fadeUp(0.1)}
        className="mt-6 text-secondary text-[17px] max-w-2xl mx-auto leading-[28px] text-center font-bold"
      >
        I lead media teams and run digital presence for communities — planning content,
        designing campaigns, and telling visual stories that bring people in.
      </motion.p>

      {/* Roles */}
      <div className="mt-14 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 max-w-5xl mx-auto">
        {mediaRoles.map((r, index) => (
          <RoleCard key={r.org} index={index} {...r} />
        ))}
      </div>

      {/* Skills — one quiet panel, four columns */}
      <motion.div
        {...fadeUp(0.1)}
        className="mt-14 max-w-5xl mx-auto rounded-[20px] bg-[#0d0a22]/85 border border-white/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 divide-white/10"
      >
        {mediaCompetencies.map(({ title, icon, skills }, i) => (
          <div
            key={title}
            className={`p-6 ${i > 0 ? "lg:border-l lg:border-white/10" : ""} ${
              i % 2 === 1 ? "sm:border-l sm:border-white/10" : ""
            } ${i > 1 ? "sm:border-t sm:border-white/10 lg:border-t-0" : ""}`}
          >
            <div className="flex items-center gap-2.5">
              <i className={`${icon} text-[#f02d5a]`} aria-hidden="true" />
              <h3 className="text-white text-[15px] font-semibold">{title}</h3>
            </div>
            <ul className="mt-4 space-y-1.5">
              {skills.map((skill) => (
                <li key={skill} className="text-secondary text-sm">
                  {skill}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </motion.div>

      {/* Strengths — single line */}
      <motion.div {...fadeUp(0.1)} className="mt-10 text-center">
        <p className="inline-block max-w-5xl font-mono text-xs sm:text-sm text-white/80 tracking-wide leading-relaxed bg-black/80 border border-white/10 rounded-2xl sm:rounded-full px-5 py-2.5">
          {strengths.join("  •  ")}
        </p>
      </motion.div>
    </div>
  );
};

export default SectionWrapper(MediaSocial, "media");
