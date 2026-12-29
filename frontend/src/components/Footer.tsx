import React, { useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { UtensilsCrossed, Phone, Mail, MapPin, Clock, ArrowUp } from 'lucide-react';
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';

const WORDMARK_LETTERS = [
  { char: 'G', group: 'gaon' },
  { char: 'a', group: 'gaon' },
  { char: 'o', group: 'gaon' },
  { char: 'n', group: 'gaon' },
  { char: 'Z', group: 'zaika' },
  { char: 'a', group: 'zaika' },
  { char: 'i', group: 'zaika' },
  { char: 'k', group: 'zaika' },
  { char: 'a', group: 'zaika' },
] as const;

const Footer: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentYear = new Date().getFullYear();
  const prefersReducedMotion = useReducedMotion();

  const wordmarkWrapRef = useRef<HTMLDivElement | null>(null);
  const isWordmarkInView = useInView(wordmarkWrapRef, {
    once: true,
    amount: 0.01,
    margin: '0px 0px 160px 0px',
  });
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [glowVisible, setGlowVisible] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 260, damping: 28, mass: 0.3 });
  const smoothY = useSpring(mouseY, { stiffness: 260, damping: 28, mass: 0.3 });

  const { scrollYProgress } = useScroll({
    target: wordmarkWrapRef,
    offset: ['start end', 'end end'],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], [prefersReducedMotion ? 0 : 18, 0]);
  const parallaxScale = useTransform(scrollYProgress, [0, 1], [prefersReducedMotion ? 1 : 0.97, 1]);

  const handlePointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = wordmarkWrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const scrollTo = (id: string) => {
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 150);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative overflow-hidden bg-[#FFF3E8] border-t border-orange-200/80 text-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FC8019] to-[#FF5200] text-white flex items-center justify-center">
                <UtensilsCrossed className="w-4 h-4" />
              </span>
              <span className="font-extrabold text-xl text-gray-900">
                Gaon <span className="text-[#FC8019]">Zaika</span>
              </span>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed">
              Fresh village-style meals &amp; Gaon Mart daily groceries delivered hot across Janghai, Prayagraj.
            </p>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ECFBF4] text-[#0C831F] text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-[#0C831F] animate-pulse" /> Live in Prayagraj
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-gray-900">Explore</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              {[
                { label: 'Home', id: 'home' },
                { label: 'Where We Deliver', id: 'locations' },
                { label: 'Menu', id: 'menu' },
                { label: 'Mission & Vision', id: 'about' },
                { label: 'Partner With Us', id: 'contact' },
              ].map((link) => (
                <li key={link.id}>
                  <button
                    onClick={() => scrollTo(link.id)}
                    className="hover:text-[#FC8019] font-medium transition"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-3">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-gray-900">Contact</h3>
            <div className="space-y-2.5 text-sm text-gray-600">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#FC8019] mt-0.5 shrink-0" />
                <span>Janghai, Prayagraj, Uttar Pradesh</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#FC8019] shrink-0" />
                <span>+91 81828 38680 · +91 90057 54137</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#FC8019] shrink-0" />
                <span>gaonzaika@gmail.com</span>
              </div>
            </div>
          </div>

          {/* Hours */}
          <div className="space-y-3">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-gray-900">Hours</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-[#FC8019] mt-0.5 shrink-0" />
                <div>
                  <div className="font-bold text-gray-800">Mon – Fri</div>
                  <div>11:00 AM – 10:00 PM</div>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-[#FC8019] mt-0.5 shrink-0" />
                <div>
                  <div className="font-bold text-gray-800">Sat – Sun</div>
                  <div>12:00 PM – 11:00 PM</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="border-t border-orange-200 mt-10 pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-600">
          <p>© {currentYear} Gaon Zaika. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-5 font-semibold">
            <button onClick={() => navigate('/privacy-policy')} className="hover:text-[#FC8019] transition">
              Privacy Policy
            </button>
            <button onClick={() => navigate('/terms-conditions')} className="hover:text-[#FC8019] transition">
              Terms &amp; Conditions
            </button>
            <button onClick={() => navigate('/refund-cancellation')} className="hover:text-[#FC8019] transition">
              Refund &amp; Cancellation
            </button>
            <button onClick={() => navigate('/delete-account')} className="hover:text-[#FC8019] transition">
              Delete Account
            </button>
            <button
              onClick={scrollToTop}
              aria-label="Back to top"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/80 hover:bg-white border border-orange-200/90 text-gray-700 hover:text-[#FC8019] shadow-sm transition"
            >
              Top <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Oversized Animated Kinetic Wordmark */}
      <div
        ref={wordmarkWrapRef}
        onMouseMove={handlePointerMove}
        onMouseEnter={() => setGlowVisible(true)}
        onMouseLeave={() => {
          setGlowVisible(false);
          setHoveredIdx(null);
        }}
        className="relative w-full pt-4 pb-2 sm:pt-6 sm:pb-0 select-none overflow-hidden bg-gradient-to-b from-transparent via-[#FFEBD8]/50 to-[#FFE3C7]/75"
      >
        {/* Subtle cursor-following warm aura behind typography (no blur filter cost) */}
        {!prefersReducedMotion && glowVisible && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.9 }}
            exit={{ opacity: 0 }}
            style={{
              x: smoothX,
              y: smoothY,
              translateX: '-50%',
              translateY: '-50%',
            }}
            transition={{ opacity: { duration: 0.2 } }}
            className="pointer-events-none absolute top-0 left-0 w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-[radial-gradient(circle,rgba(252,128,25,0.24)_0%,rgba(255,82,0,0.09)_42%,transparent_72%)]"
          />
        )}

        {/* Single GPU-composited sunlight sheen sweeping over wordmark */}
        {!prefersReducedMotion && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-1/3 z-20 gz-footer-sheen-band"
          />
        )}

        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 text-center relative z-10">
          <div className="flex items-center justify-center gap-2.5 text-[10px] sm:text-xs font-bold uppercase tracking-[0.26em] text-orange-700/65 mb-2 sm:mb-3">
            <span className="h-px w-6 sm:w-10 bg-orange-300/80" />
            <span>Fresh from Janghai · Delivered with warmth</span>
            <span className="h-px w-6 sm:w-10 bg-orange-300/80" />
          </div>

          <motion.div
            style={{ y: parallaxY, scale: parallaxScale }}
            aria-label="GaonZaika"
            className="font-display inline-flex items-baseline justify-center flex-nowrap whitespace-nowrap leading-[0.88] tracking-[-0.045em] pb-1 sm:pb-2 pt-3 text-[clamp(3.2rem,16.5vw,15.2rem)] will-change-transform"
          >
            {WORDMARK_LETTERS.map((item, idx) => {
              const distance = hoveredIdx === null ? 99 : Math.abs(hoveredIdx - idx);
              const isExact = distance === 0;
              const isNeighbor = distance === 1;
              const isZaika = item.group === 'zaika';

              const liftY = prefersReducedMotion ? 0 : isExact ? -14 : isNeighbor ? -6 : 0;
              const letterScale = prefersReducedMotion ? 1 : isExact ? 1.06 : isNeighbor ? 1.02 : 1;
              const tilt =
                prefersReducedMotion || !isExact ? 0 : idx % 2 === 0 ? -2.2 : 2.2;

              return (
                <motion.span
                  key={`${item.char}-${idx}`}
                  initial={prefersReducedMotion ? { y: 0, opacity: 1 } : { y: 26, opacity: 0.18 }}
                  animate={
                    prefersReducedMotion || isWordmarkInView
                      ? { y: 0, opacity: 1 }
                      : { y: 26, opacity: 0.18 }
                  }
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.36,
                    ease: [0.22, 1, 0.36, 1],
                    delay: prefersReducedMotion ? 0 : idx * 0.025,
                  }}
                  className="inline-block"
                >
                  <motion.span
                    onMouseEnter={() => setHoveredIdx(idx)}
                    animate={{ y: liftY, scale: letterScale, rotate: tilt }}
                    transition={{ type: 'spring', stiffness: 520, damping: 26, mass: 0.35 }}
                    className={[
                      'inline-block cursor-pointer will-change-transform',
                      'gz-footer-wordmark-fill',
                      isZaika ? 'gz-footer-wordmark-zaika' : '',
                      isExact
                        ? isZaika
                          ? 'gz-footer-letter-active-zaika'
                          : 'gz-footer-letter-active'
                        : '',
                    ].join(' ')}
                  >
                    {item.char}
                  </motion.span>
                </motion.span>
              );
            })}
          </motion.div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
