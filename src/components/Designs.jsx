import React from "react";
import { Link } from "react-router-dom";
import { Images } from "lucide-react";
import GridMotion from "./GridMotion";
import { designImages } from "../constants/designs";

const Designs = () => {
  // Repeat and slice to fill exactly 28 slots of the animated grid
  const gridImages = [...designImages, ...designImages].slice(0, 28);

  return (
    <div id="designs">
      <GridMotion
        items={gridImages}
        gradientColor="rgba(255,255,255,0.05)"
        title="Design Gallery"
        subtitle="Posters • Logos • Thumbnails"
        action={
          <Link to="/designs/gallery" className="gridMotion-cta">
            <Images size={18} aria-hidden="true" />
            View Full Gallery
          </Link>
        }
      />
    </div>
  );
};

export default Designs;
