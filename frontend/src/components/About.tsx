import React from 'react';
import { motion } from 'framer-motion';
import { Heart, Target, Compass, Users, Award, CheckCircle2 } from 'lucide-react';
import { SpotlightCard } from './motion/MotionPrimitives';

const values = [
  {
    icon: Heart,
    title: 'Made with Love',
    desc: "Every dish carries the warmth and honesty of a home kitchen.",
    tone: 'bg-rose-50 text-rose-600',
  },
  {
    icon: CheckCircle2,
    title: 'Pure & Fresh',
    desc: 'Fresh local vegetables, pure oils, and zero preservatives.',
    tone: 'bg-[#ECFBF4] text-[#0C831F]',
  },
  {
    icon: Users,
    title: 'Community First',
    desc: 'Empowering village cooks, local farmers, and hometown riders.',
    tone: 'bg-[#FFF4EB] text-[#FC8019]',
  },
  {
    icon: Award,
    title: 'Traditional Recipes',
    desc: 'Keeping centuries-old regional flavors alive for new generations.',
    tone: 'bg-amber-50 text-amber-600',
  },
];

const team = [
  { name: 'Khushal Yadav', role: 'Founder' },
  { name: 'Satyam Yadav', role: 'Co-founder' },
  { name: 'Ramesh Kumar', role: 'Founding Team' },
  { name: 'Shabhajeet Gautam', role: 'Founding Team' },
  { name: 'Sachin Yadav', role: 'Founding Team' },
];

const About: React.FC = () => {
  return (
    <section id="about" className="py-16 sm:py-24 bg-[#FFF9F3] border-y border-orange-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Heading */}
        <div className="text-center max-w-3xl mx-auto">
          <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-[#FC8019] bg-[#FFF4EB] border border-orange-200 px-3.5 py-1 rounded-full mb-3">
            About Gaon Zaika
          </span>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-gray-900">
            A story from the village <span className="text-[#FC8019]">in every meal.</span>
          </h2>
          <p className="text-base sm:text-lg text-gray-600 mt-4 leading-relaxed">
            We are building rural and semi-urban India&apos;s most trusted food and daily grocery delivery network — warm, honest, and rooted in our own neighborhoods.
          </p>
        </div>

        {/* Mission & Vision Cards (Bright Light Theme) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <SpotlightCard
              spotlightColor="rgba(252,128,25,0.12)"
              className="h-full bg-white rounded-3xl border border-orange-200 p-7 sm:p-8 shadow-sm space-y-4"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#FFF4EB] text-[#FC8019] flex items-center justify-center">
                <Target className="w-6 h-6" />
              </div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#FC8019]">Our Mission</div>
              <h3 className="text-2xl font-black text-gray-900">
                Deliver fresh, home-style meals &amp; essentials fast — without losing authenticity.
              </h3>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                To bring hot, hygienic, preservative-free village food and everyday groceries directly to families at fair prices, while creating steady income for local kitchens and delivery partners in every town we launch.
              </p>
            </SpotlightCard>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            <SpotlightCard
              spotlightColor="rgba(12,131,31,0.12)"
              className="h-full bg-white rounded-3xl border border-emerald-200 p-7 sm:p-8 shadow-sm space-y-4"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#ECFBF4] text-[#0C831F] flex items-center justify-center">
                <Compass className="w-6 h-6" />
              </div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#0C831F]">Our Vision</div>
              <h3 className="text-2xl font-black text-gray-900">
                Every town deserves big-city delivery convenience powered by local hearts.
              </h3>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                Starting from Janghai, Prayagraj, our vision is to connect rural home cooks, neighborhood restaurants, kirana stores, and local riders across Uttar Pradesh and India through simple zone-wise delivery technology.
              </p>
            </SpotlightCard>
          </motion.div>
        </div>

        {/* Our Story Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <h3 className="text-3xl font-black text-gray-900">Our Story</h3>
            <p className="text-base text-gray-600 leading-relaxed">
              Gaon Zaika began with a simple dream: <em>“Why should authentic village flavors only be found at home when people crave them every day?”</em> In a world of rushed fast food, we brought back the soul of clay stoves, fresh harvests, and honest home cooking.
            </p>
            <p className="text-base text-gray-600 leading-relaxed">
              Today, with both <strong>Food Delivery</strong> and <strong>Gaon Mart</strong> groceries in a single app, we connect local restaurants, home kitchens, farmers, and dedicated area riders right inside our community.
            </p>
            <div className="bg-white rounded-2xl border border-orange-100 p-5 space-y-2.5 shadow-sm">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#0C831F]">
                What We Promise Every Order
              </div>
              {[
                'Fresh, authentic, preservative-free village food',
                'Transparent pricing with no surprise charges',
                'Empowerment of local kitchens, farmers & riders',
              ].map((line) => (
                <div key={line} className="flex items-center gap-2.5 text-sm font-semibold text-gray-800">
                  <CheckCircle2 className="w-4 h-4 text-[#0C831F] shrink-0" />
                  {line}
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 relative">
            <div className="rounded-3xl overflow-hidden bg-white p-2.5 border border-orange-100 shadow-xl">
              <img
                src="https://images.pexels.com/photos/3338681/pexels-photo-3338681.jpeg?auto=compress&cs=tinysrgb&w=900"
                alt="Gaon Zaika Kitchen Craft"
                loading="lazy"
                className="w-full h-[360px] sm:h-[400px] object-cover rounded-2xl"
              />
            </div>
            <div className="absolute -bottom-5 right-6 bg-white border border-orange-200 px-5 py-3.5 rounded-2xl shadow-lg">
              <div className="text-2xl font-black text-[#FC8019]">7+ Years</div>
              <div className="text-xs font-semibold text-gray-600">Culinary Heritage</div>
            </div>
          </div>
        </div>

        {/* Values Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {values.map((v) => (
            <div key={v.title} className="bg-white rounded-3xl border border-gray-200 p-6 shadow-sm space-y-3">
              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${v.tone}`}>
                <v.icon className="w-5 h-5" />
              </div>
              <h4 className="text-base font-extrabold text-gray-900">{v.title}</h4>
              <p className="text-sm text-gray-600 leading-relaxed">{v.desc}</p>
            </div>
          ))}
        </div>

        {/* Founding Team */}
        <div className="bg-white rounded-3xl border border-orange-100 p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 border-b border-gray-100">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#FC8019]">
                Meet the Builders
              </span>
              <h3 className="text-2xl font-black text-gray-900">Founding Team</h3>
            </div>
            <p className="text-xs font-semibold text-gray-500">Janghai, Prayagraj · Uttar Pradesh</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 pt-5">
            {team.map((m) => (
              <div key={m.name} className="p-3 rounded-2xl bg-[#FFF9F3] border border-orange-100/70">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#FC8019] to-[#FF5200] text-white font-extrabold text-xs flex items-center justify-center mb-2.5">
                  {m.name.split(' ').map((n) => n[0]).join('')}
                </div>
                <div className="font-bold text-sm text-gray-900">{m.name}</div>
                <div className="text-xs font-semibold text-[#C2410C]">{m.role}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
