import React from 'react';

const brushVariants = [
  { src: "/brand-assets/brush-contacts.png", transform: "rotate(-1.4deg)" },
  { src: "/brand-assets/brush-messages.png", transform: "rotate(0.9deg)" },
  { src: "/brand-assets/brush-call-notes.png", transform: "rotate(-0.5deg)" },
  { src: "/brand-assets/brush-start.png", transform: "rotate(1.5deg)" },
];

export const BrushStroke = ({ variant = 0 }) => {
  const brush = brushVariants[variant % brushVariants.length];

  return (
    <img
      src={brush.src}
      alt=""
      style={{
        position: "absolute",
        left: "-0.08em",
        right: "-0.09em",
        bottom: "0em",
        width: "calc(100% + 0.14em)",
        height: "0.24em",
        zIndex: -1,
        transformOrigin: "left center",
        opacity: 0.92,
        pointerEvents: "none",
        objectFit: "fill",
        transform: brush.transform,
      }}
      aria-hidden="true"
    />
  );
};

export const AccentWord = ({ children, variant = 0 }) => {
  return (
    <span style={{ position: "relative", display: "inline-block", zIndex: 1 }}>
      {children}
      <BrushStroke variant={variant} />
    </span>
  );
};
