import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu as MenuIcon, X, UtensilsCrossed, MapPin, ArrowRight } from 'lucide-react';
import { MagneticButton } from './motion/MotionPrimitives';

const navItems = [
  { name: 'Locations', id: 'locations' },
  { name: 'Tech & Vision', id: 'innovation' },
  { name: 'Menu', id: 'menu' },
  { name: 'About', id: 'about' },
  { name: 'Partner', id: 'contact' },
];

const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToSection = (sectionId: string) => {
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' }), 150);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
    setIsOpen(false);
  };

  return (
    <>
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="fixed top-0 left-0 right-0 z-50 px-3 sm:px-6 pt-3"
      >
        <nav
          className={`max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-5 h-16 rounded-2xl border transition-all duration-300 ${
            isScrolled
              ? 'bg-white/95 backdrop-blur-xl border-orange-100 shadow-[0_10px_30px_-10px_rgba(252,128,25,0.18)]'
              : 'bg-white/85 backdrop-blur-md border-orange-100/80 shadow-sm'
          }`}
        >
          {/* Brand + Live City Chip */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => (location.pathname !== '/' ? navigate('/') : scrollToSection('home'))}
              className="flex items-center gap-2.5 group"
            >
              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FC8019] to-[#FF5200] text-white flex items-center justify-center shadow-sm">
                <UtensilsCrossed className="w-4.5 h-4.5" />
              </span>
              <span className="font-extrabold text-xl tracking-tight text-gray-900">
                Gaon <span className="text-[#FC8019]">Zaika</span>
              </span>
            </button>
            <button
              onClick={() => scrollToSection('locations')}
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF4EB] border border-orange-200/70 text-xs font-bold text-[#C2410C] hover:bg-orange-100 transition"
            >
              <MapPin className="w-3.5 h-3.5" /> Janghai, Prayagraj
            </button>
          </div>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className="px-3.5 py-2 rounded-xl text-sm font-semibold text-gray-700 hover:text-[#FC8019] hover:bg-[#FFF4EB] transition"
              >
                {item.name}
              </button>
            ))}
          </div>

          {/* Primary Orange CTA */}
          <div className="flex items-center gap-2">
            <MagneticButton
              onClick={() => scrollToSection('menu')}
              className="hidden sm:inline-flex items-center gap-1.5 bg-gradient-to-r from-[#FC8019] to-[#FF5200] hover:from-[#EA580C] hover:to-[#E04300] text-white px-5 py-2.5 rounded-full text-sm font-bold shadow-[0_8px_20px_-6px_rgba(252,128,25,0.55)] transition"
            >
              Explore Menu <ArrowRight className="w-4 h-4" />
            </MagneticButton>
            <button
              onClick={() => setIsOpen((v) => !v)}
              aria-label="Toggle menu"
              className="md:hidden w-10 h-10 rounded-xl bg-[#FFF4EB] text-[#FC8019] flex items-center justify-center"
            >
              {isOpen ? <X className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="fixed inset-x-3 top-22 z-40 md:hidden bg-white border border-orange-100 rounded-2xl p-3 shadow-2xl mt-2"
            style={{ top: 82 }}
          >
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className="w-full text-left px-4 py-3 rounded-xl text-sm font-bold text-gray-800 hover:bg-[#FFF4EB] hover:text-[#FC8019]"
              >
                {item.name}
              </button>
            ))}
            <button
              onClick={() => scrollToSection('contact')}
              className="w-full mt-2 py-3 rounded-xl bg-gradient-to-r from-[#FC8019] to-[#FF5200] text-white text-sm font-bold"
            >
              Order / Contact Us
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
