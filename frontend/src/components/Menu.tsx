import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Clock, Flame } from 'lucide-react';
import { SpotlightCard } from './motion/MotionPrimitives';

interface MenuItem {
  name: string;
  description: string;
  price: string;
  image: string;
  popular: boolean;
  spicy: number;
}

const categories = [
  { id: 'thali', name: 'Thali Specials' },
  { id: 'roti', name: 'Breads & Parathas' },
  { id: 'sabji', name: 'Vegetables' },
  { id: 'dal', name: 'Dal & Curry' },
  { id: 'rice', name: 'Rice & Biryani' },
  { id: 'dessert', name: 'Desserts' },
];

const menuItems: Record<string, MenuItem[]> = {
  thali: [
    { name: 'Village Thali', description: 'Dal, seasonal vegetable, roti, rice, papad, pickle & salad.', price: '₹180', image: 'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg?auto=compress&cs=tinysrgb&w=700', popular: true, spicy: 2 },
    { name: 'Rajasthani Thali', description: 'Dal baati churma, gatte ki sabji & warm bajra roti.', price: '₹220', image: 'https://images.pexels.com/photos/6210747/pexels-photo-6210747.jpeg?auto=compress&cs=tinysrgb&w=700', popular: false, spicy: 3 },
    { name: 'Punjabi Thali', description: 'Rajma, masala chole, makki roti & sarson ka saag.', price: '₹200', image: 'https://images.pexels.com/photos/5560763/pexels-photo-5560763.jpeg?auto=compress&cs=tinysrgb&w=700', popular: false, spicy: 2 },
  ],
  roti: [
    { name: 'Tandoori Roti', description: 'Hand-patted wheat flatbread baked in a glowing clay oven.', price: '₹25', image: 'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg?auto=compress&cs=tinysrgb&w=700', popular: true, spicy: 0 },
    { name: 'Aloo Paratha', description: 'Spiced potato flatbread served with desi ghee and curd.', price: '₹45', image: 'https://images.pexels.com/photos/2474661/pexels-photo-2474661.jpeg?auto=compress&cs=tinysrgb&w=700', popular: true, spicy: 1 },
    { name: 'Gobi Paratha', description: 'Crisp cauliflower stuffed flatbread with village spices.', price: '₹40', image: 'https://images.pexels.com/photos/5560763/pexels-photo-5560763.jpeg?auto=compress&cs=tinysrgb&w=700', popular: false, spicy: 1 },
  ],
  sabji: [
    { name: 'Mixed Vegetables', description: 'Farm-fresh seasonal harvest tossed in roasted homestyle masala.', price: '₹120', image: 'https://images.pexels.com/photos/6210747/pexels-photo-6210747.jpeg?auto=compress&cs=tinysrgb&w=700', popular: true, spicy: 2 },
    { name: 'Palak Paneer', description: 'Velvety spinach purée folded with homemade cottage cheese.', price: '₹140', image: 'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg?auto=compress&cs=tinysrgb&w=700', popular: false, spicy: 2 },
  ],
  dal: [
    { name: 'Dal Tadka', description: 'Yellow lentils tempered live with smoky cumin, garlic & ghee.', price: '₹80', image: 'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg?auto=compress&cs=tinysrgb&w=700', popular: true, spicy: 1 },
    { name: 'Dal Makhani', description: 'Slow-simmered black lentils enriched with white butter.', price: '₹100', image: 'https://images.pexels.com/photos/6210747/pexels-photo-6210747.jpeg?auto=compress&cs=tinysrgb&w=700', popular: false, spicy: 1 },
  ],
  rice: [
    { name: 'Jeera Rice', description: 'Fluffy basmati rice tempered with roasted cumin seeds.', price: '₹60', image: 'https://images.pexels.com/photos/723198/pexels-photo-723198.jpeg?auto=compress&cs=tinysrgb&w=700', popular: true, spicy: 0 },
    { name: 'Veg Biryani', description: 'Aromatic layered basmati rice with herbs and vegetables.', price: '₹150', image: 'https://images.pexels.com/photos/106343/pexels-photo-106343.jpeg?auto=compress&cs=tinysrgb&w=700', popular: false, spicy: 2 },
  ],
  dessert: [
    { name: 'Gulab Jamun', description: 'Warm khoya dumplings soaked in cardamom syrup.', price: '₹40', image: 'https://images.pexels.com/photos/6210747/pexels-photo-6210747.jpeg?auto=compress&cs=tinysrgb&w=700', popular: true, spicy: 0 },
    { name: 'Kheer', description: 'Creamy rice pudding finished with saffron and nuts.', price: '₹50', image: 'https://images.pexels.com/photos/723198/pexels-photo-723198.jpeg?auto=compress&cs=tinysrgb&w=700', popular: false, spicy: 0 },
  ],
};

const Menu: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState('thali');

  return (
    <section id="menu" className="py-16 sm:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-[#FC8019] bg-[#FFF4EB] px-3 py-1 rounded-full mb-2">
            Our Food Menu
          </span>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-gray-900">
            Freshly cooked classics you&apos;ll love
          </h2>
          <p className="text-sm sm:text-base text-gray-600 mt-2">
            Browse popular dishes across our partner kitchens — order easily on the Gaon Zaika app.
          </p>
        </div>

        {/* Vibrant Orange Pill Tabs */}
        <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-2 mb-10">
          {categories.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`relative px-5 py-2.5 rounded-full text-sm font-bold whitespace-nowrap transition-colors ${
                  active ? 'text-white' : 'text-gray-700 bg-gray-100 hover:bg-[#FFF4EB] hover:text-[#FC8019]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="gz-food-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-[#FC8019] to-[#FF5200] shadow-md"
                  />
                )}
                <span className="relative z-10">{cat.name}</span>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {(menuItems[activeCategory] || []).map((item) => (
              <SpotlightCard
                key={item.name}
                spotlightColor="rgba(252,128,25,0.1)"
                className="bg-white rounded-3xl border border-gray-200 shadow-sm hover:shadow-xl transition-shadow group"
              >
                <div className="relative h-52 overflow-hidden rounded-t-3xl bg-orange-50">
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {item.popular && (
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FC8019] text-white text-xs font-extrabold shadow">
                      <Star className="w-3 h-3 fill-current" /> Bestseller
                    </span>
                  )}
                  <span className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-white text-gray-900 text-sm font-black shadow">
                    {item.price}
                  </span>
                </div>

                <div className="p-5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-4 h-4 rounded border-2 border-[#0C831F] flex items-center justify-center shrink-0">
                        <span className="w-2 h-2 rounded-full bg-[#0C831F]" />
                      </span>
                      <h3 className="text-lg font-extrabold text-gray-900 truncate">{item.name}</h3>
                    </div>
                    {item.spicy > 0 && (
                      <div className="flex items-center shrink-0" aria-label={`Spice ${item.spicy}`}>
                        {Array.from({ length: item.spicy }).map((_, i) => (
                          <Flame key={i} className="w-3.5 h-3.5 text-[#FC8019] fill-current" />
                        ))}
                      </div>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">{item.description}</p>
                  <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-xs font-semibold text-gray-500">
                    <span className="inline-flex items-center gap-1 text-[#0C831F]">
                      <Clock className="w-3.5 h-3.5" /> 15–20 mins
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#ECFBF4] text-[#0C831F] font-bold">
                      <Star className="w-3 h-3 fill-current" /> 4.5+
                    </span>
                  </div>
                </div>
              </SpotlightCard>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};

export default Menu;
