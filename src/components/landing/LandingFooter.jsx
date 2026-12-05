// src/components/landing/LandingFooter.jsx
import React from "react";
import HalftoneWordmarkFooter from "../ui/halftone-wordmark-footer";

export const LandingFooter = () => {
  const footerColumns = [
    {
      title: "Exploration",
      links: [
        { label: "Dashboard", href: "/dashboard" },
        { label: "Explore Universes", href: "/explore" },
        { label: "Create Reality", href: "/create" },
        { label: "Branch Comparison", href: "/compare" },
        { label: "Saved Timelines", href: "/saved" },
      ],
    },
    {
      title: "Community & Signals",
      links: [
        { label: "GitHub", href: "https://github.com/jigarghoghari59", external: true },
        { label: "LinkedIn", href: "https://www.linkedin.com/in/jigar-ghoghari-b4227a352?utm_source=share_via&utm_content=profile&utm_medium=member_android", external: true },
        { label: "Discord", href: "https://discord.gg/ngcxtrhuF2", external: true },
        { label: "System Settings", href: "/settings" },
        { label: "Disclaimer & Privacy", href: "/legal" },
      ],
    },
  ];

  return (
    <div className="relative w-full z-10">
      {/* Top Hairline Curve Line */}
      <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-accent/35 to-transparent pointer-events-none z-20" />

      <HalftoneWordmarkFooter
        wordmark="PARALLEL"
        label="PARALLEL"
        meta="One Life. Infinite Possibilities. · ©2026"
        columns={footerColumns}
        preset="parallel"
        dotGap={6}
        radius={95}
        crop={0.24}
        grain={0}
        interactive={true}
        height="540px"
        className="border-t border-rule"
      />
    </div>
  );
};

export default LandingFooter;
