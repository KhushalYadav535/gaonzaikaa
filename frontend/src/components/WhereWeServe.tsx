import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  MapPin,
  Clock,
  CheckCircle2,
  Sparkles,
  UtensilsCrossed,
  ShoppingBasket,
  Bike,
  Smartphone,
  ChefHat,
  ArrowRight,
} from 'lucide-react';
import api from '../services/api';
import { SpotlightCard } from './motion/MotionPrimitives';

interface PublicZone {
  _id?: string;
  name: string;
  city: string;
  state: string;
  radiusKm: number;
  foodEnabled?: boolean;
  martEnabled?: boolean;
  foodRadiusKm?: number;
  martRadiusKm?: number;
  status: 'live' | 'coming_soon';
  eta: string;
  hours: string;
  deliveryFee: number;
  waitlistCount?: number;
}

// Shown immediately & used as fallback if public zones endpoint is offline/empty
const DEFAULT_AREAS: PublicZone[] = [
  {
    name: 'Janghai Main Town',
    city: 'Prayagraj',
    state: 'Uttar Pradesh',
    radiusKm: 10,
    status: 'live',
    eta: '25–40 mins',
    hours: '11:00 AM – 11:00 PM',
    deliveryFee: 20,
  },
  {
    name: 'Nearby Villages & Highways',
    city: 'Prayagraj District',
    state: 'Uttar Pradesh',
    radiusKm: 10,
    status: 'live',
    eta: '30–45 mins',
    hours: '11:00 AM – 10:30 PM',
    deliveryFee: 25,
  },
  {
    name: 'Expanding Nearby Towns',
    city: 'Uttar Pradesh',
    state: 'Uttar Pradesh',
    radiusKm: 8,
    status: 'coming_soon',
    eta: 'Launching Soon',
    hours: 'Pre-launch Waitlist',
    deliveryFee: 20,
  },
];

const steps = [
  {
    icon: Smartphone,
    step: 'Step 1',
    title: 'Choose Food or Groceries',
    desc: 'Browse local restaurant menus or fresh Gaon Mart essentials in one simple app.',
    tone: 'bg-[#FFF4EB] text-[#FC8019]',
  },
  {
    icon: ChefHat,
    step: 'Step 2',
    title: 'Freshly Prepared & Packed',
    desc: 'Local kitchens cook your order fresh right after confirmation — never pre-packed.',
    tone: 'bg-amber-50 text-amber-600',
  },
  {
    icon: Bike,
    step: 'Step 3',
    title: 'Live Zone Delivery',
    desc: 'A rider assigned to your exact area picks it up and brings it warm to your door.',
    tone: 'bg-[#ECFBF4] text-[#0C831F]',
  },
];

const WhereWeServe: React.FC = () => {
  const [zones, setZones] = useState<PublicZone[]>(DEFAULT_AREAS);
  const [joinedId, setJoinedId] = useState<string | null>(null);

  useEffect(() => {
    api
      .get('/zones/public')
      .then((res) => {
        if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
          setZones(res.data.data);
        }
      })
      .catch(() => {
        // Fallback keeps default Janghai coverage visible cleanly
      });
  }, []);

  const handleJoinWaitlist = async (zone: PublicZone) => {
    if (!zone._id) {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    try {
      await api.post('/zones/waitlist', { zoneId: zone._id });
      setJoinedId(zone._id);
      setZones((prev) =>
        prev.map((z) => (z._id === zone._id ? { ...z, waitlistCount: (z.waitlistCount || 0) + 1 } : z))
      );
    } catch {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-[#FFF9F3]">
      {/* Where We're Launched Section */}
      <section id="locations" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-22">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0C831F] bg-[#ECFBF4] border border-emerald-200 px-3 py-1 rounded-full mb-2">
              <MapPin className="w-3.5 h-3.5" /> Where We Are Launched
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-gray-900">
              Now serving <span className="text-[#FC8019]">Janghai &amp; nearby areas</span>
            </h2>
          </div>
          <p className="text-sm text-gray-600 max-w-md">
            Powered by zone-wise hyperlocal delivery so riders stay close, food arrives hot, and we expand area by area responsibly.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {zones.map((z, idx) => {
            const isLive = z.status === 'live';
            return (
              <motion.div
                key={z._id || `${z.name}-${idx}`}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08 }}
              >
                <SpotlightCard
                  spotlightColor={isLive ? 'rgba(12,131,31,0.1)' : 'rgba(252,128,25,0.12)'}
                  className={`h-full bg-white rounded-3xl p-6 border shadow-sm ${
                    isLive ? 'border-emerald-200' : 'border-amber-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div>
                      <h3 className="text-lg font-extrabold text-gray-900">{z.name}</h3>
                      <p className="text-xs font-medium text-gray-500">
                        {z.city}, {z.state}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold shrink-0 ${
                        isLive ? 'bg-[#ECFBF4] text-[#0C831F]' : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {isLive ? <CheckCircle2 className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}
                      {isLive ? 'LIVE NOW' : 'COMING SOON'}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs text-gray-600 mb-5">
                    <div className="flex items-center justify-between py-1.5 border-b border-gray-100">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#FC8019]" /> Delivery ETA
                      </span>
                      <span className="font-bold text-gray-900">{z.eta}</span>
                    </div>
                    <div className="flex items-center justify-between py-1.5 border-b border-gray-100">
                      <span>Services</span>
                      <span className="flex items-center gap-1.5">
                        {z.foodEnabled !== false && (
                          <span className="px-2 py-0.5 rounded-full bg-[#FFF4EB] text-[#C2410C] text-[10px] font-extrabold">
                            Food · {z.foodRadiusKm || z.radiusKm}km
                          </span>
                        )}
                        {z.martEnabled !== false && (
                          <span className="px-2 py-0.5 rounded-full bg-[#ECFBF4] text-[#0C831F] text-[10px] font-extrabold">
                            Mart · {z.martRadiusKm || z.radiusKm}km
                          </span>
                        )}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-1.5">
                      <span>{isLive ? 'Base Delivery Fee' : 'Area Requests'}</span>
                      <span className="font-bold text-gray-900">
                        {isLive ? `₹${z.deliveryFee}` : `${z.waitlistCount || 0} joined`}
                      </span>
                    </div>
                  </div>

                  {isLive ? (
                    <button
                      onClick={() => document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' })}
                      className="w-full py-2.5 rounded-xl bg-[#ECFBF4] hover:bg-emerald-100 text-[#0C831F] text-xs font-extrabold transition"
                    >
                      Browse Dishes in This Area →
                    </button>
                  ) : (
                    <button
                      onClick={() => handleJoinWaitlist(z)}
                      disabled={Boolean(z._id && joinedId === z._id)}
                      className="w-full py-2.5 rounded-xl bg-[#FFF4EB] hover:bg-orange-100 text-[#C2410C] text-xs font-extrabold transition disabled:opacity-70"
                    >
                      {z._id && joinedId === z._id ? 'Added to Launch Waitlist ✓' : 'Request Launch in Your Area'}
                    </button>
                  )}
                </SpotlightCard>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Dual Service Showcase: Food Delivery + Gaon Mart */}
      <section id="services" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gradient-to-br from-[#FFF4EB] via-white to-white rounded-3xl border border-orange-200 p-7 sm:p-9 flex flex-col justify-between gap-6 shadow-sm">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#FC8019] text-white flex items-center justify-center shadow-sm">
                <UtensilsCrossed className="w-6 h-6" />
              </div>
              <h3 className="text-2xl sm:text-3xl font-black text-gray-900">Gaon Zaika Food Delivery</h3>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                From hearty village thalis and tandoori rotis to fresh parathas, biryanis, and sweets — order from trusted local kitchens with transparent pricing and live rider tracking.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {['Pure Veg & Non-Veg', 'Live GPS Tracking', 'ZaikaCoins Rewards', 'Zero Hidden Fees'].map((tag) => (
                <span key={tag} className="px-3 py-1 rounded-full bg-white border border-orange-200 text-xs font-bold text-[#C2410C]">
                  {tag}
                </span>
              ))}
            </div>
            <button
              onClick={() => document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' })}
              className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#FC8019] hover:text-[#EA580C]"
            >
              Explore Food Menu <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="bg-gradient-to-br from-[#ECFBF4] via-white to-white rounded-3xl border border-emerald-200 p-7 sm:p-9 flex flex-col justify-between gap-6 shadow-sm">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#0C831F] text-white flex items-center justify-center shadow-sm">
                <ShoppingBasket className="w-6 h-6" />
              </div>
              <h3 className="text-2xl sm:text-3xl font-black text-gray-900">Gaon Mart Quick Groceries</h3>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                Need fresh vegetables, atta, rice, oil, dairy, or evening snacks fast? Gaon Mart brings neighborhood grocery staples straight to your home in 15–30 minutes.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {['15–30 Min Delivery', 'Farm-Fresh Produce', 'Daily Essentials', 'Cash on Delivery'].map((tag) => (
                <span key={tag} className="px-3 py-1 rounded-full bg-white border border-emerald-200 text-xs font-bold text-[#0C831F]">
                  {tag}
                </span>
              ))}
            </div>
            <button
              onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
              className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#0C831F] hover:text-[#096718]"
            >
              Partner as Grocery Store <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* How It Works — 3 Simple Steps */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-[#FC8019] bg-[#FFF4EB] px-3 py-1 rounded-full mb-2">
            How It Works
          </span>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-gray-900">
            From craving to doorstep in 3 steps
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {steps.map((s) => (
            <div key={s.step} className="bg-white rounded-3xl border border-gray-200 p-6 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${s.tone}`}>
                  <s.icon className="w-6 h-6" />
                </div>
                <span className="text-xs font-extrabold text-gray-400 uppercase tracking-wider">{s.step}</span>
              </div>
              <h3 className="text-lg font-extrabold text-gray-900">{s.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default WhereWeServe;
