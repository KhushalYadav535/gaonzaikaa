import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useScroll, useTransform, MotionValue } from 'framer-motion';

/**
 * Aceternity UI–inspired mouse-following Spotlight Bento Card.
 */
export const SpotlightCard: React.FC<{
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
}> = ({ children, className = '', spotlightColor = 'rgba(252, 128, 25, 0.16)' }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [opacity, setOpacity] = useState(0);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseEnter={() => setOpacity(1)}
      onMouseLeave={() => setOpacity(0)}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        className="pointer-events-none absolute -inset-px transition-opacity duration-300"
        style={{
          opacity,
          background: `radial-gradient(420px circle at ${pos.x}px ${pos.y}px, ${spotlightColor}, transparent 45%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};

/**
 * Spring-physics Magnetic CTA Button.
 */
export const MagneticButton: React.FC<{
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  type?: 'button' | 'submit';
  disabled?: boolean;
}> = ({ children, onClick, className = '', type = 'button', disabled = false }) => {
  const ref = useRef<HTMLButtonElement | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 18, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 260, damping: 18, mass: 0.4 });

  const onMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!ref.current || disabled) return;
    const rect = ref.current.getBoundingClientRect();
    x.set((e.clientX - (rect.left + rect.width / 2)) * 0.18);
    y.set((e.clientY - (rect.top + rect.height / 2)) * 0.18);
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      onClick={onClick}
      onMouseMove={onMove}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
      style={{ x: sx, y: sy }}
      whileTap={{ scale: 0.96 }}
      className={className}
    >
      {children}
    </motion.button>
  );
};

/**
 * Word-by-word scroll-linked opacity reveal (Awwwards editorial manifesto).
 */
const RevealWord: React.FC<{
  word: string;
  range: [number, number];
  progress: MotionValue<number>;
}> = ({ word, range, progress }) => {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return (
    <motion.span style={{ opacity }} className="inline-block mr-[0.26em] transition-none">
      {word}
    </motion.span>
  );
};

export const ScrollManifesto: React.FC<{ text: string; className?: string }> = ({
  text,
  className = '',
}) => {
  const containerRef = useRef<HTMLParagraphElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.85', 'end 0.42'],
  });
  const words = text.split(' ');
  return (
    <p ref={containerRef} className={className}>
      {words.map((word, i) => {
        const start = i / words.length;
        const end = start + 1 / words.length;
        return <RevealWord key={`${word}-${i}`} word={word} range={[start, end]} progress={scrollYProgress} />;
      })}
    </p>
  );
};

/**
 * Dual-speed editorial infinite marquee strip.
 */
export const InfiniteMarquee: React.FC<{ items: string[]; reverse?: boolean; className?: string }> = ({
  items,
  reverse = false,
  className = '',
}) => {
  const doubled = [...items, ...items, ...items, ...items];
  return (
    <div className={`overflow-hidden whitespace-nowrap select-none ${className}`}>
      <div className={`gz-marquee-track ${reverse ? 'gz-marquee-reverse' : ''}`}>
        {doubled.map((item, idx) => (
          <span key={idx} className="inline-flex items-center gap-6 pr-6">
            <span>{item}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-orange-500 shrink-0" />
          </span>
        ))}
      </div>
    </div>
  );
};
