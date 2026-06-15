import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";

const images = [
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRrn5bwKqUo-wx2DcfCVcOx4AXVnlfYwg4IDpghFla5mA&s=10",
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT3vMVhR79tu5vV5iOsBlq5KK3IZpfm5KSe-U83XaMFzw&s=10"
];

export const HeroCarousel = () => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % images.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="absolute inset-0 w-full h-full -z-10">
      <AnimatePresence mode="wait">
        <motion.img
          key={index}
          src={images[index]}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.4 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.5 }}
          className="w-full h-full object-cover"
        />
      </AnimatePresence>
      <div className="absolute inset-0 bg-black/60" />
    </div>
  );
};
