import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

interface GalleryImage {
  src: string;
  alt: string;
  category: 'food' | 'kitchen';
}

const images: GalleryImage[] = [
  { src: 'https://images.pexels.com/photos/1603901/pexels-photo-1603901.jpeg?auto=compress&cs=tinysrgb&w=900', alt: 'Traditional Village Thali', category: 'food' },
  { src: 'https://images.pexels.com/photos/3338681/pexels-photo-3338681.jpeg?auto=compress&cs=tinysrgb&w=900', alt: 'Clay-Stove Kitchen Craft', category: 'kitchen' },
  { src: 'https://images.pexels.com/photos/5560763/pexels-photo-5560763.jpeg?auto=compress&cs=tinysrgb&w=900', alt: 'Fresh Tandoori Flatbreads', category: 'food' },
  { src: 'https://images.pexels.com/photos/6210747/pexels-photo-6210747.jpeg?auto=compress&cs=tinysrgb&w=900', alt: 'Dal Baati Churma Feast', category: 'food' },
  { src: 'https://images.pexels.com/photos/2474661/pexels-photo-2474661.jpeg?auto=compress&cs=tinysrgb&w=900', alt: 'Stuffed Parathas & Curd', category: 'food' },
  { src: 'https://images.pexels.com/photos/723198/pexels-photo-723198.jpeg?auto=compress&cs=tinysrgb&w=900', alt: 'Aromatic Basmati & Spices', category: 'kitchen' },
];

const Gallery: React.FC = () => {
  const [filter, setFilter] = useState<'all' | 'food' | 'kitchen'>('all');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const visible = filter === 'all' ? images : images.filter((i) => i.category === filter);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (selectedIndex === null) return;
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight') setSelectedIndex((i) => (i === null ? null : (i + 1) % visible.length));
      if (e.key === 'ArrowLeft') setSelectedIndex((i) => (i === null ? null : (i - 1 + visible.length) % visible.length));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedIndex, visible.length]);

  return (
    <section id="gallery" className="py-16 sm:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-[#FC8019] bg-[#FFF4EB] px-3 py-1 rounded-full mb-2">
              Food Gallery
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-gray-900">
              Fresh plates from our kitchens
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {([
              { id: 'all', label: 'All Photos' },
              { id: 'food', label: 'Dishes' },
              { id: 'kitchen', label: 'Kitchens' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                onClick={() => { setFilter(tab.id); setSelectedIndex(null); }}
                className={`px-4 py-2 rounded-full text-xs font-bold transition ${
                  filter === tab.id
                    ? 'bg-[#FC8019] text-white shadow-sm'
                    : 'bg-gray-100 text-gray-700 hover:bg-[#FFF4EB] hover:text-[#FC8019]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <AnimatePresence>
            {visible.map((image, idx) => (
              <motion.button
                key={image.alt}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                onClick={() => setSelectedIndex(idx)}
                className="group bg-white rounded-3xl border border-gray-200 p-2 shadow-sm hover:shadow-xl transition text-left overflow-hidden"
              >
                <div className="relative h-60 rounded-2xl overflow-hidden bg-orange-50">
                  <img
                    src={image.src}
                    alt={image.alt}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="px-2 py-3 flex items-center justify-between">
                  <span className="font-extrabold text-sm text-gray-900">{image.alt}</span>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FFF4EB] text-[#C2410C] capitalize">
                    {image.category}
                  </span>
                </div>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Light-Theme Frosted Lightbox Modal */}
      <AnimatePresence>
        {selectedIndex !== null && visible[selectedIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedIndex(null)}
            className="fixed inset-0 z-[100] bg-white/92 backdrop-blur-xl flex items-center justify-center p-4"
          >
            <button
              onClick={() => setSelectedIndex(null)}
              aria-label="Close"
              className="absolute top-5 right-5 w-11 h-11 rounded-full bg-gray-100 hover:bg-orange-100 text-gray-800 flex items-center justify-center shadow"
            >
              <X className="w-5 h-5" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); setSelectedIndex((selectedIndex - 1 + visible.length) % visible.length); }}
              aria-label="Previous"
              className="absolute left-4 sm:left-8 w-11 h-11 rounded-full bg-white border border-gray-200 hover:bg-orange-50 text-gray-800 flex items-center justify-center shadow"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); setSelectedIndex((selectedIndex + 1) % visible.length); }}
              aria-label="Next"
              className="absolute right-4 sm:right-8 w-11 h-11 rounded-full bg-white border border-gray-200 hover:bg-orange-50 text-gray-800 flex items-center justify-center shadow"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            <motion.div
              key={visible[selectedIndex].alt}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-3xl w-full bg-white rounded-3xl p-3 border border-gray-200 shadow-2xl space-y-3"
            >
              <img
                src={visible[selectedIndex].src}
                alt={visible[selectedIndex].alt}
                className="w-full max-h-[68vh] object-cover rounded-2xl"
              />
              <div className="px-2 pb-1 flex items-center justify-between">
                <div className="text-lg font-extrabold text-gray-900">{visible[selectedIndex].alt}</div>
                <span className="text-xs font-bold text-gray-500">
                  {selectedIndex + 1} / {visible.length}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Gallery;
