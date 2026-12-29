import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Rocket, CheckCircle2, Clock, Sparkles, MapPin } from 'lucide-react';

const ROADMAP = [
  {
    phase: 'Phase 01',
    status: 'LIVE NOW',
    title: 'Janghai, Prayagraj',
    desc: 'Food delivery + Gaon Mart essentials, live Socket.IO tracking, Cash on Delivery & ZaikaCoins.',
    badgeClass: 'bg-[#ECFBF4] text-[#0C831F] border-emerald-200',
    icon: CheckCircle2,
  },
  {
    phase: 'Phase 02',
    status: 'NEXT UP',
    title: 'Adjacent Rural Zones',
    desc: 'Demand-led rollout into nearby villages using our waitlist tracker and zone launch checklists.',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: Clock,
  },
  {
    phase: 'Phase 03',
    status: 'PLANNED',
    title: 'Micro Dark Stores',
    desc: 'Dedicated neighborhood Gaon Mart hubs for consistent 15–20 minute essential deliveries.',
    badgeClass: 'bg-[#FFF4EB] text-[#C2410C] border-orange-200',
    icon: MapPin,
  },
  {
    phase: 'Phase 04',
    status: 'VISION',
    title: '100+ Kitchens Across UP',
    desc: 'Empowering rural women chefs, local farmers, and hometown delivery fleets across Tier-2/3 towns.',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    icon: Sparkles,
  },
];

const FAQS = [
  {
    q: 'Where is Gaon Zaika currently delivering?',
    a: 'We are live in Janghai, Prayagraj (Uttar Pradesh) and nearby mapped areas. You can check your exact spot in the Where We Are Launched section or inside the mobile app — if your town is coming soon, join the waitlist!',
  },
  {
    q: 'How are Food Delivery and Gaon Mart different?',
    a: 'Food Delivery brings hot meals from local kitchens and restaurants (typically 25–40 mins). Gaon Mart delivers daily groceries like vegetables, dairy, atta, rice, and snacks faster inside a tighter local radius (15–30 mins).',
  },
  {
    q: 'Is Cash on Delivery available?',
    a: 'Yes! Cash on Delivery is available right now so every household can order comfortably with zero payment friction.',
  },
  {
    q: 'How do delivery partners get assigned orders?',
    a: 'Our zone engine routes every new order first to online riders assigned to that exact area — reducing travel distance, keeping food warm, and helping riders earn more per hour.',
  },
  {
    q: 'I own a local restaurant or kirana store. How do I join?',
    a: 'Scroll to the Partner With Us section below, pick Restaurant or Gaon Mart Supplier, and submit the form. Our local onboarding team will help digitize your menu and go live.',
  },
];

const RoadmapAndFAQ: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section className="py-16 sm:py-24 bg-[#FFF9F3] border-t border-orange-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        {/* Expansion Roadmap */}
        <div>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#FC8019] bg-[#FFF4EB] border border-orange-200 px-3 py-1 rounded-full mb-2">
              <Rocket className="w-3.5 h-3.5" /> Expansion Roadmap
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-gray-900">
              From one town to a connected rural network
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {ROADMAP.map((item) => (
              <div
                key={item.phase}
                className="bg-white rounded-3xl border border-gray-200 p-6 shadow-sm space-y-3 relative"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-gray-400 uppercase tracking-wider">
                    {item.phase}
                  </span>
                  <span className={`inline-flex items-center gap-1 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${item.badgeClass}`}>
                    <item.icon className="w-3 h-3" /> {item.status}
                  </span>
                </div>
                <h3 className="text-lg font-black text-gray-900">{item.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive FAQ Accordion */}
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-[#0C831F] bg-[#ECFBF4] border border-emerald-200 px-3 py-1 rounded-full mb-2">
              Quick Answers
            </span>
            <h2 className="text-3xl font-black tracking-tight text-gray-900">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div
                  key={faq.q}
                  className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm"
                >
                  <button
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left"
                  >
                    <span className="text-sm sm:text-base font-extrabold text-gray-900">{faq.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#FC8019] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22 }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 text-sm text-gray-600 leading-relaxed border-t border-gray-100 pt-3">
                          {faq.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default RoadmapAndFAQ;
