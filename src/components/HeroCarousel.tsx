import React, { useState, useEffect } from "react";

const images = [
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRrn5bwKqUo-wx2DcfCVcOx4AXVnlfYwg4IDpghFla5mA&s=10",
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT3vMVhR79tu5vV5iOsBlq5KK3IZpfm5KSe-U83XaMFzw&s=10"
];

export const HeroCarousel = () => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % images.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="absolute inset-0 w-full h-full -z-10 overflow-hidden">
      {images.map((img, idx) => (
        <div
          key={idx}
          className="absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out"
          style={{
            backgroundImage: `url(${img})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            opacity: idx === index ? 0.35 : 0
          }}
        />
      ))}
      <div className="absolute inset-0 bg-black/60" />
    </div>
  );
};
