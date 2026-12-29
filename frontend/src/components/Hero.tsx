import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  MapPin,
  Clock,
  Star,
  UtensilsCrossed,
  ShoppingBasket,
  ArrowRight,
  Truck,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import ShaderAura from './motion/ShaderAura';
import { InfiniteMarquee, MagneticButton, SpotlightCard } from './motion/MotionPrimitives';

gsap.registerPlugin(ScrollTrigger);

const popularDishes = [
  {
    name: 'Royal Village Thali',
    desc: 'Dal, seasonal sabzi, smoky tandoori roti, jeera rice, papad & homemade pickle.',
    image: 'https://images.pexels.com/photos/1603901/pexels-photo-1603901.jpeg?auto=compress&cs=tinysrgb&w=800',
    price: '₹180',
    rating: '4.9',
    time: '25–35 mins',
    badge: 'Bestseller',
    veg: true,
  },
  {
    name: 'Clay-Oven Tandoori Roti',
    desc: 'Fresh wheat bread baked crisp in traditional clay tandoor with desi ghee.',
    image: 'https://images.pexels.com/photos/5560763/pexels-photo-5560763.jpeg?auto=compress&cs=tinysrgb&w=800',
    price: '₹25',
    rating: '4.8',
    time: '15–20 mins',
    badge: 'Chulha Fresh',
    veg: true,
  },
  {
    name: 'Dal Baati Churma',
    desc: 'Golden ghee-dipped baatis served with spiced panchmel dal and sweet churma.',
    image: 'https://images.pexels.com/photos/6210747/pexels-photo-6210747.jpeg?auto=compress&cs=tinysrgb&w=800',
    price: '₹220',
    rating: '4.9',
    time: '30–40 mins',
    badge: 'Most Ordered',
    veg: true,
  },
];

const Hero: React.FC = () => {
  const heroRef = useRef<HTMLElement | null>(null);
  const foodCardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (foodCardRef.current) {
        gsap.to(foodCardRef.current, {
          yPercent: -8,
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.5,
          },
        });
      }
    }, heroRef);
    return () => ctx.revert();
  }, []);

  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <section id="home" ref={heroRef} className="relative bg-white overflow-hidden">
      {/* Bright Sunlit Food Delivery Hero (Swiggy / Zomato / Dunzo vibe) */}
      <div className="relative pt-28 pb-16 sm:pt-32 sm:pb-20">
        <div className="absolute inset-0 z-0 opacity-75">
          <ShaderAura />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 border border-emerald-200 shadow-sm text-xs font-bold text-[#0C831F]"
              >
                <span className="w-2 h-2 rounded-full bg-[#0C831F] animate-pulse" />
                Live in Janghai, Prayagraj · Food &amp; Groceries
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="text-4xl sm:text-5xl lg:text-[3.7rem] font-black tracking-[-0.035em] leading-[1.05] text-gray-900"
              >
                Ghar jaisa{' '}
                <span className="text-[#FC8019]">fresh food</span> &amp; daily{' '}
                <span className="text-[#0C831F]">groceries</span> — delivered hot.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.15 }}
                className="text-base sm:text-lg text-gray-600 leading-relaxed max-w-xl"
              >
                Order authentic local dishes from trusted village kitchens and fresh vegetables, dairy &amp; essentials from <strong className="text-[#0C831F]">Gaon Mart</strong> — right to your doorstep in minutes.
              </motion.p>

              {/* Quick Dual Service Pills (Zomato + Blinkit/Dunzo style) */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.25 }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg"
              >
                <button
                  onClick={() => scrollTo('menu')}
                  className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-orange-200 hover:border-[#FC8019] shadow-sm hover:shadow-md transition text-left group"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#FFF4EB] text-[#FC8019] flex items-center justify-center shrink-0">
                    <UtensilsCrossed className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-gray-900 group-hover:text-[#FC8019] transition">
                      Food Delivery
                    </div>
                    <div className="text-xs text-gray-500">Hot meals · 25–40 mins</div>
                  </div>
                </button>

                <button
                  onClick={() => scrollTo('services')}
                  className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-emerald-200 hover:border-[#0C831F] shadow-sm hover:shadow-md transition text-left group"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#ECFBF4] text-[#0C831F] flex items-center justify-center shrink-0">
                    <ShoppingBasket className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-gray-900 group-hover:text-[#0C831F] transition">
                      Gaon Mart
                    </div>
                    <div className="text-xs text-gray-500">Groceries · 15–30 mins</div>
                  </div>
                </button>
              </motion.div>

              {/* CTA Row */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.35 }}
                className="flex flex-wrap items-center gap-3 pt-1"
              >
                <MagneticButton
                  onClick={() => scrollTo('menu')}
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-[#FC8019] to-[#FF5200] hover:from-[#EA580C] hover:to-[#E04300] text-white px-7 py-3.5 rounded-full text-sm font-extrabold shadow-[0_14px_30px_-8px_rgba(252,128,25,0.55)] transition"
                >
                  Browse Full Menu <ArrowRight className="w-4 h-4" />
                </MagneticButton>
                <button
                  onClick={() => scrollTo('locations')}
                  className="inline-flex items-center gap-2 bg-white hover:bg-orange-50 text-gray-800 border border-gray-200 px-6 py-3.5 rounded-full text-sm font-bold shadow-sm transition"
                >
                  <MapPin className="w-4 h-4 text-[#FC8019]" /> Check Live Areas
                </button>
              </motion.div>

              {/* Trust Strip */}
              <div className="flex flex-wrap items-center gap-5 pt-3 text-xs font-semibold text-gray-600">
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-[#FC8019]" /> Local Riders
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#0C831F]" /> Cash on Delivery
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" /> ZaikaCoins Rewards
                </span>
              </div>
            </div>

            {/* Right Appetizing Food Collage */}
            <div className="lg:col-span-6 relative">
              <div ref={foodCardRef} className="grid grid-cols-12 gap-4 items-end">
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7 }}
                  className="col-span-7 relative rounded-3xl overflow-hidden bg-white p-2 border border-orange-100 shadow-[0_24px_60px_-20px_rgba(252,128,25,0.28)]"
                >
                  <div className="relative aspect-[4/5] rounded-2xl overflow-hidden">
                    <img
                      src="https://images.pexels.com/photos/1603901/pexels-photo-1603901.jpeg?auto=compress&cs=tinysrgb&w=1000"
                      alt="Gaon Zaika Signature Village Thali"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-[#0C831F] text-xs font-extrabold shadow flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-current" /> 4.9 Rated
                    </div>
                  </div>
                  <div className="p-3 flex items-center justify-between">
                    <div>
                      <div className="text-sm font-extrabold text-gray-900">Village Thali</div>
                      <div className="text-xs text-gray-500">Hot &amp; Fresh • 25–35 mins</div>
                    </div>
                    <span className="text-sm font-black text-[#FC8019]">₹180</span>
                  </div>
                </motion.div>

                <div className="col-span-5 space-y-4">
                  <motion.div
                    initial={{ opacity: 0, y: 28 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.75, delay: 0.15 }}
                    className="rounded-3xl overflow-hidden bg-white p-2 border border-emerald-100 shadow-lg"
                  >
                    <div className="relative aspect-[4/3] rounded-2xl overflow-hidden">
                      <img
                        src="https://images.pexels.com/photos/5560763/pexels-photo-5560763.jpeg?auto=compress&cs=tinysrgb&w=700"
                        alt="Fresh Tandoori Roti"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="pt-2 px-1 pb-1">
                      <div className="text-xs font-extrabold text-gray-900">Tandoori Roti</div>
                      <div className="text-[11px] font-bold text-[#0C831F]">Clay Oven • ₹25</div>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 28 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.75, delay: 0.28 }}
                    className="rounded-2xl bg-gradient-to-br from-[#ECFBF4] to-white border border-emerald-200 p-4 shadow-md"
                  >
                    <div className="w-9 h-9 rounded-xl bg-[#0C831F] text-white flex items-center justify-center mb-2">
                      <ShoppingBasket className="w-4 h-4" />
                    </div>
                    <div className="text-sm font-extrabold text-gray-900">Gaon Mart Express</div>
                    <div className="text-xs text-gray-600 mt-0.5">
                      Fresh sabzi, milk, atta &amp; snacks in 15–30 mins
                    </div>
                  </motion.div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bright Appetizing Marquee Strip */}
      <div className="bg-[#FFF4EB] border-y border-orange-200/70 py-3.5">
        <InfiniteMarquee
          items={[
            'HOT VILLAGE THALI',
            'FRESH TANDOORI ROTI',
            'DAL BAATI CHURMA',
            'GAON MART GROCERIES',
            'LIVE ORDER TRACKING',
            'CASH ON DELIVERY',
            'PRAYAGRAJ FAVORITES',
          ]}
          className="text-xs sm:text-sm font-extrabold tracking-wide text-[#C2410C]"
        />
      </div>

      {/* Most Ordered Dishes — Clean Swiggy/Zomato White Cards */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-[#FC8019] bg-[#FFF4EB] px-3 py-1 rounded-full mb-2">
              Popular Right Now
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-gray-900">
              Customer favorites in Janghai
            </h2>
          </div>
          <button
            onClick={() => scrollTo('menu')}
            className="text-sm font-bold text-[#FC8019] hover:text-[#EA580C] inline-flex items-center gap-1"
          >
            See full menu <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {popularDishes.map((dish, idx) => (
            <motion.div
              key={dish.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
            >
              <SpotlightCard
                spotlightColor="rgba(252,128,25,0.12)"
                className="h-full bg-white rounded-3xl border border-gray-200 shadow-sm hover:shadow-xl transition-shadow group"
              >
                <div className="relative h-56 overflow-hidden rounded-t-3xl bg-orange-50">
                  <img
                    src={dish.image}
                    alt={dish.name}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 text-[#FC8019] text-xs font-extrabold shadow-sm">
                    {dish.badge}
                  </span>
                  <span className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-white text-gray-900 text-sm font-black shadow">
                    {dish.price}
                  </span>
                </div>
                <div className="p-5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded border-2 border-[#0C831F] flex items-center justify-center shrink-0">
                        <span className="w-2 h-2 rounded-full bg-[#0C831F]" />
                      </span>
                      <h3 className="text-lg font-extrabold text-gray-900">{dish.name}</h3>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#0C831F] text-white text-xs font-bold shrink-0">
                      <Star className="w-3 h-3 fill-current" /> {dish.rating}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">{dish.desc}</p>
                  <div className="pt-2 flex items-center justify-between text-xs font-semibold text-gray-500 border-t border-gray-100">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#0C831F]" /> {dish.time}
                    </span>
                    <button
                      onClick={() => scrollTo('menu')}
                      className="text-[#FC8019] font-extrabold hover:underline"
                    >
                      View Dish →
                    </button>
                  </div>
                </div>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Hero;
