import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  Cell,
} from 'recharts';
import {
  Smartphone,
  UtensilsCrossed,
  ShoppingBasket,
  Bike,
  Radio,
  ShieldCheck,
  MapPin,
  Cpu,
  Layers,
  Zap,
  Users,
  TrendingUp,
} from 'lucide-react';
import { SpotlightCard } from './motion/MotionPrimitives';

interface EcoNode {
  id: string;
  label: string;
  sub: string;
  x: number;
  y: number;
  color: string;
  bg: string;
  border: string;
  icon: React.ComponentType<{ className?: string }>;
  detail: string;
  metric: string;
  links: string[];
}

// Interconnected Gaon Zaika Hyperlocal Ecosystem (coordinates inside 800×420 SVG canvas)
const ECO_NODES: EcoNode[] = [
  {
    id: 'customer',
    label: 'Customer App',
    sub: 'Food + Gaon Mart',
    x: 110,
    y: 110,
    color: '#FC8019',
    bg: '#FFF4EB',
    border: '#FDBA74',
    icon: Smartphone,
    detail: 'One lightweight app built for rural 4G networks — smart image caching, transparent bills, ZaikaCoins & live tracking.',
    metric: '2 Services · 1 App',
    links: ['zone', 'gps', 'orders'],
  },
  {
    id: 'waitlist',
    label: 'Waitlist Demand',
    sub: 'Next Towns',
    x: 110,
    y: 300,
    color: '#D97706',
    bg: '#FFFBEB',
    border: '#FCD34D',
    icon: Users,
    detail: 'Outside-zone users tap Join Waitlist instead of hitting a dead end — helping us launch new towns driven by real demand.',
    metric: 'Data-Led Expansion',
    links: ['zone', 'ops'],
  },
  {
    id: 'zone',
    label: 'Hyperlocal Zone Engine',
    sub: 'Core Brain',
    x: 400,
    y: 205,
    color: '#E85D04',
    bg: '#FFF4EB',
    border: '#FC8019',
    icon: Layers,
    detail: 'Geofenced Food (e.g. 7 km) and Gaon Mart (e.g. 2.5 km) radii with independent ON/OFF switches, rain surge, and launch checklists.',
    metric: 'Zomato / Instamart Model',
    links: ['customer', 'waitlist', 'kitchen', 'mart', 'rider', 'gps', 'ops'],
  },
  {
    id: 'kitchen',
    label: 'Local Kitchens',
    sub: 'Village Chefs',
    x: 685,
    y: 80,
    color: '#FC8019',
    bg: '#FFF4EB',
    border: '#FDBA74',
    icon: UtensilsCrossed,
    detail: 'Instant order jingles, live kitchen queue tabs, and one-tap stock switches keep local restaurants fast during peak hours.',
    metric: 'Zero Middlemen',
    links: ['zone', 'rider', 'gps'],
  },
  {
    id: 'mart',
    label: 'Gaon Mart & Farmers',
    sub: 'Daily Staples',
    x: 685,
    y: 205,
    color: '#0C831F',
    bg: '#ECFBF4',
    border: '#86EFAC',
    icon: ShoppingBasket,
    detail: 'Atomic inventory prevents overselling — stock reserves instantly on checkout and auto-restores if an order cancels.',
    metric: 'Atomic Stock Lock',
    links: ['zone', 'rider'],
  },
  {
    id: 'rider',
    label: 'Zone-Scoped Riders',
    sub: 'Local Fleet',
    x: 685,
    y: 335,
    color: '#2563EB',
    bg: '#EFF6FF',
    border: '#93C5FD',
    icon: Bike,
    detail: 'Orders dispatch strictly to riders assigned to that exact zone — shorter trips, warmer meals, higher daily rider earnings.',
    metric: 'Same-Zone First',
    links: ['zone', 'kitchen', 'mart', 'gps'],
  },
  {
    id: 'gps',
    label: 'Real-Time Socket GPS',
    sub: 'Live Tracking',
    x: 400,
    y: 62,
    color: '#0C831F',
    bg: '#ECFBF4',
    border: '#86EFAC',
    icon: Radio,
    detail: 'JWT-secured WebSocket rooms push live rider pins & status updates directly to the map with zero heavy page reloads.',
    metric: 'Low-Bandwidth Live',
    links: ['customer', 'zone', 'kitchen', 'rider'],
  },
  {
    id: 'ops',
    label: 'Ops Launch Control',
    sub: 'Live Command',
    x: 400,
    y: 352,
    color: '#7C3AED',
    bg: '#F5F3FF',
    border: '#C4B5FD',
    icon: Cpu,
    detail: 'Interactive coverage maps, launch readiness gates, support inbox & instant rain-mode controls built for real operators.',
    metric: '6-Point Launch Gate',
    links: ['zone', 'waitlist'],
  },
];

const ECO_EDGES: [string, string][] = [
  ['customer', 'zone'],
  ['customer', 'gps'],
  ['waitlist', 'zone'],
  ['waitlist', 'ops'],
  ['zone', 'kitchen'],
  ['zone', 'mart'],
  ['zone', 'rider'],
  ['zone', 'gps'],
  ['zone', 'ops'],
  ['kitchen', 'rider'],
  ['mart', 'rider'],
  ['rider', 'gps'],
];

// Illustrative delivery-time comparison by distance (km) — hyperlocal zone model vs traditional citywide dispatch
const SPEED_DATA = [
  { km: '1 km', zoneMins: 16, standardMins: 32 },
  { km: '2 km', zoneMins: 19, standardMins: 37 },
  { km: '3 km', zoneMins: 24, standardMins: 43 },
  { km: '4 km', zoneMins: 28, standardMins: 48 },
  { km: '5 km', zoneMins: 32, standardMins: 54 },
  { km: '7 km', zoneMins: 38, standardMins: 62 },
];

// Illustrative local-economy value split per ₹100 food order
const ECONOMY_DATA = [
  { label: 'Kitchens & Farmers', value: 76, color: '#FC8019' },
  { label: 'Local Riders', value: 14, color: '#0C831F' },
  { label: 'Packaging & Ops', value: 6, color: '#2563EB' },
  { label: 'Tech & Growth', value: 4, color: '#D97706' },
];

const INNOVATION_CARDS = [
  {
    icon: Layers,
    title: 'Dual-Radius Geofencing',
    desc: 'Separate ON/OFF switches and radii for Food (5–8 km) and Gaon Mart (2–3 km) inside the same town.',
    tone: 'bg-[#FFF4EB] text-[#FC8019]',
  },
  {
    icon: Radio,
    title: 'Live Socket.IO Tracking',
    desc: 'Real-time rider coordinates stream through encrypted scoped rooms — smooth tracking even on slower rural data.',
    tone: 'bg-[#ECFBF4] text-[#0C831F]',
  },
  {
    icon: ShieldCheck,
    title: 'Server-Verified Pricing',
    desc: 'Every price, coupon, surge fee & ZaikaCoin deduction is recalculated atomically on our backend — zero tampering.',
    tone: 'bg-blue-50 text-blue-600',
  },
  {
    icon: Zap,
    title: 'Atomic Inventory Safety',
    desc: 'Gaon Mart stock decrements atomically at checkout and restores immediately if an order fails or cancels.',
    tone: 'bg-amber-50 text-amber-600',
  },
  {
    icon: MapPin,
    title: 'Demand-First Expansion',
    desc: 'Outside-zone customers join a live waitlist so we launch new villages where demand and kitchens align.',
    tone: 'bg-rose-50 text-rose-600',
  },
  {
    icon: TrendingUp,
    title: 'Sunlight-Ready Partner Apps',
    desc: 'Dedicated high-contrast light-theme apps for kitchen staff and outdoor delivery partners — built for real work.',
    tone: 'bg-purple-50 text-purple-600',
  },
];

const TechAndImpact: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('zone');
  const [simDistance, setSimDistance] = useState<number>(2.0);

  const selectedNode = ECO_NODES.find((n) => n.id === selectedId) || ECO_NODES[2];
  const foodLive = simDistance <= 7;
  const martLive = simDistance <= 2.5;
  const foodEta = `${Math.round(14 + simDistance * 3.5)}–${Math.round(22 + simDistance * 4)} mins`;
  const martEta = `${Math.round(10 + simDistance * 4.2)}–${Math.round(16 + simDistance * 5)} mins`;
  const fee = simDistance <= 2.5 ? 15 : simDistance <= 5 ? 20 : 30;

  return (
    <section id="innovation" className="py-16 sm:py-24 bg-white border-t border-orange-100 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Heading */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#FC8019] bg-[#FFF4EB] border border-orange-200 px-3.5 py-1 rounded-full">
            <Cpu className="w-3.5 h-3.5" /> Village Roots × Modern Technology
          </span>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-gray-900">
            Built in a village. <span className="text-[#FC8019]">Engineered like a unicorn.</span>
          </h2>
          <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
            Explore how our interconnected hyperlocal ecosystem links local kitchens, farmers, riders, and customers in real time.
          </p>
        </div>

        {/* 1. Interactive Interconnected Ecosystem Graph */}
        <div className="bg-[#FFF9F3] rounded-3xl border border-orange-200/80 p-5 sm:p-7 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h3 className="text-lg sm:text-xl font-black text-gray-900">
                Interconnected Hyperlocal Network
              </h3>
              <p className="text-xs sm:text-sm text-gray-600">
                Click any node to inspect how data, orders &amp; live GPS flow through Gaon Zaika
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0C831F] bg-[#ECFBF4] border border-emerald-200 px-3 py-1 rounded-full">
              <span className="w-2 h-2 rounded-full bg-[#0C831F] animate-pulse" /> Interactive Live Graph
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* SVG Graph Canvas */}
            <div className="lg:col-span-8 bg-white rounded-2xl border border-orange-100 p-2 sm:p-4 overflow-x-auto">
              <svg
                viewBox="0 0 800 420"
                className="w-full min-w-[600px] h-auto"
                role="img"
                aria-label="Interconnected Gaon Zaika Delivery Ecosystem Graph"
              >
                <defs>
                  <pattern id="gz-dots" width="22" height="22" patternUnits="userSpaceOnUse">
                    <circle cx="2" cy="2" r="1.2" fill="#E7DFD3" />
                  </pattern>
                </defs>
                <rect width="800" height="420" fill="url(#gz-dots)" rx="16" />

                {/* Edges + Animated Data Pulses */}
                {ECO_EDGES.map(([aId, bId], idx) => {
                  const a = ECO_NODES.find((n) => n.id === aId)!;
                  const b = ECO_NODES.find((n) => n.id === bId)!;
                  const active = selectedId === aId || selectedId === bId;
                  const mx = (a.x + b.x) / 2;
                  const my = (a.y + b.y) / 2 - 18;
                  const d = `M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`;
                  return (
                    <g key={`${aId}-${bId}`}>
                      <path
                        d={d}
                        fill="none"
                        stroke={active ? '#FC8019' : '#D6CFC4'}
                        strokeWidth={active ? 2.8 : 1.6}
                        strokeDasharray={active ? 'none' : '5 5'}
                        opacity={active ? 0.95 : 0.7}
                      />
                      {active && (
                        <circle r="4.5" fill="#0C831F">
                          <animateMotion
                            dur={`${1.8 + (idx % 3) * 0.45}s`}
                            repeatCount="indefinite"
                            path={d}
                          />
                        </circle>
                      )}
                    </g>
                  );
                })}

                {/* Clickable Nodes */}
                {ECO_NODES.map((node) => {
                  const active = selectedId === node.id;
                  const linked = selectedNode.links.includes(node.id);
                  const w = node.id === 'zone' ? 176 : 146;
                  const h = node.id === 'zone' ? 68 : 58;
                  return (
                    <g
                      key={node.id}
                      onClick={() => setSelectedId(node.id)}
                      style={{ cursor: 'pointer' }}
                    >
                      {active && (
                        <rect
                          x={node.x - w / 2 - 6}
                          y={node.y - h / 2 - 6}
                          width={w + 12}
                          height={h + 12}
                          rx="20"
                          fill={node.color}
                          opacity="0.16"
                        />
                      )}
                      <rect
                        x={node.x - w / 2}
                        y={node.y - h / 2}
                        width={w}
                        height={h}
                        rx="16"
                        fill={active ? node.bg : '#FFFFFF'}
                        stroke={active ? node.color : linked ? node.border : '#E5E7EB'}
                        strokeWidth={active ? 2.5 : 1.5}
                      />
                      <circle cx={node.x - w / 2 + 22} cy={node.y} r="7" fill={node.color} opacity={active ? 1 : 0.8} />
                      <text
                        x={node.x - w / 2 + 37}
                        y={node.y - 4}
                        fontSize="12.5"
                        fontWeight="800"
                        fill="#111827"
                      >
                        {node.label}
                      </text>
                      <text
                        x={node.x - w / 2 + 37}
                        y={node.y + 13}
                        fontSize="11"
                        fontWeight="600"
                        fill="#6B7280"
                      >
                        {node.sub}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Node Detail Card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedNode.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
                className="lg:col-span-4 bg-white rounded-2xl border border-orange-100 p-6 flex flex-col justify-between gap-5 shadow-sm"
              >
                <div className="space-y-4">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center border"
                    style={{
                      backgroundColor: selectedNode.bg,
                      borderColor: selectedNode.border,
                      color: selectedNode.color,
                    }}
                  >
                    <selectedNode.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <span
                      className="inline-block text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-2"
                      style={{ backgroundColor: selectedNode.bg, color: selectedNode.color }}
                    >
                      {selectedNode.metric}
                    </span>
                    <h4 className="text-xl font-black text-gray-900">{selectedNode.label}</h4>
                    <p className="text-sm text-gray-600 leading-relaxed mt-2">{selectedNode.detail}</p>
                  </div>
                </div>
                <div className="pt-4 border-t border-gray-100">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">
                    Connected To
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedNode.links.map((id) => {
                      const target = ECO_NODES.find((n) => n.id === id);
                      if (!target) return null;
                      return (
                        <button
                          key={id}
                          onClick={() => setSelectedId(id)}
                          className="text-xs font-bold px-2.5 py-1 rounded-full bg-gray-100 hover:bg-[#FFF4EB] text-gray-700 hover:text-[#FC8019] transition"
                        >
                          {target.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* 2. Interactive Dual-Radius Zone Simulator */}
        <div className="bg-gradient-to-br from-[#ECFBF4] via-white to-[#FFF4EB] rounded-3xl border border-orange-200/70 p-6 sm:p-8 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-5">
              <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-[#0C831F] bg-white border border-emerald-200 px-3 py-1 rounded-full">
                Try Our Zone Engine Live
              </span>
              <h3 className="text-2xl sm:text-3xl font-black text-gray-900">
                Smart Dual-Radius Coverage Simulator
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Slide to move a customer pin outward from Janghai town center. See how <strong>Food Delivery (7 km)</strong> and <strong>Gaon Mart (2.5 km)</strong> operate independently — just like Swiggy &amp; Instamart.
              </p>

              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between text-sm font-extrabold">
                  <span className="text-gray-700">Customer Distance from Center</span>
                  <span className="text-[#FC8019] text-lg tabular-nums">{simDistance.toFixed(1)} km</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={9.5}
                  step={0.5}
                  value={simDistance}
                  onChange={(e) => setSimDistance(Number(e.target.value))}
                  className="w-full accent-[#FC8019] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-semibold text-gray-400">
                  <span>0.5 km (Town Core)</span>
                  <span>2.5 km (Mart Edge)</span>
                  <span>7.0 km (Food Edge)</span>
                  <span>9.5 km</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className={`rounded-2xl p-4 border bg-white ${foodLive ? 'border-orange-300' : 'border-gray-200'}`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-extrabold text-gray-800">Food Delivery</span>
                    <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${foodLive ? 'bg-[#FFF4EB] text-[#C2410C]' : 'bg-amber-50 text-amber-700'}`}>
                      {foodLive ? 'LIVE' : 'WAITLIST'}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-gray-900">
                    {foodLive ? `${foodEta} • ₹${fee} fee` : 'Coming Soon · Join Waitlist'}
                  </div>
                </div>
                <div className={`rounded-2xl p-4 border bg-white ${martLive ? 'border-emerald-300' : 'border-gray-200'}`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-extrabold text-gray-800">Gaon Mart</span>
                    <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${martLive ? 'bg-[#ECFBF4] text-[#0C831F]' : 'bg-amber-50 text-amber-700'}`}>
                      {martLive ? 'LIVE' : 'WAITLIST'}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-gray-900">
                    {martLive ? `${martEta} • ₹${fee} fee` : 'Outside 2.5km · Food still Live!'}
                  </div>
                </div>
              </div>
            </div>

            {/* Concentric Radar Visual */}
            <div className="lg:col-span-6 flex items-center justify-center">
              <svg viewBox="0 0 340 280" className="w-full max-w-[360px] h-auto" role="img" aria-label="Dual radius zone radar">
                <circle cx="170" cy="140" r="118" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" strokeDasharray="4 4" />
                <circle cx="170" cy="140" r="88" fill="rgba(252,128,25,0.08)" stroke="#FC8019" strokeWidth="2.2" />
                <circle cx="170" cy="140" r="36" fill="rgba(12,131,31,0.14)" stroke="#0C831F" strokeWidth="2.2" strokeDasharray="5 3" />
                {/* Town Hub */}
                <circle cx="170" cy="140" r="7" fill="#FC8019" />
                <text x="170" y="160" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#111827">
                  Town Hub
                </text>
                {/* Ring labels */}
                <text x="170" y="96" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0C831F">
                  Mart 2.5km
                </text>
                <text x="170" y="45" textAnchor="middle" fontSize="10" fontWeight="700" fill="#C2410C">
                  Food 7.0km
                </text>
                {/* Moving Customer Pin */}
                <line
                  x1="170"
                  y1="140"
                  x2={170 + (simDistance / 9.5) * 114}
                  y2="140"
                  stroke={foodLive ? '#0C831F' : '#D97706'}
                  strokeWidth="2"
                  strokeDasharray="3 3"
                />
                <circle
                  cx={170 + (simDistance / 9.5) * 114}
                  cy="140"
                  r="9"
                  fill={martLive ? '#0C831F' : foodLive ? '#FC8019' : '#D97706'}
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                />
                <text
                  x={170 + (simDistance / 9.5) * 114}
                  y="124"
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="800"
                  fill="#111827"
                >
                  You
                </text>
              </svg>
            </div>
          </div>
        </div>

        {/* 3. Recharts Visual Impact & Architecture Graphs */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Speed Comparison Area Chart */}
          <div className="bg-white rounded-3xl border border-gray-200 p-6 shadow-sm space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-lg font-black text-gray-900">Why Zone Dispatch Is Faster</h3>
                <p className="text-xs text-gray-500">Illustrative ETA comparison (minutes) by distance</p>
              </div>
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#ECFBF4] text-[#0C831F]">
                Target Model
              </span>
            </div>
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={SPEED_DATA} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gzZoneGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0C831F" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#0C831F" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="gzStdGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FC8019" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#FC8019" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                  <XAxis dataKey="km" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} unit="m" />
                  <Tooltip
                    contentStyle={{ borderRadius: 12, borderColor: '#E5E7EB', fontSize: 12 }}
                    formatter={(value: any, name: any) => [
                      `${value} mins`,
                      name === 'zoneMins' ? 'Gaon Zaika Zone Dispatch' : 'Typical Citywide Pooling',
                    ]}
                  />
                  <Area type="monotone" dataKey="standardMins" stroke="#FC8019" strokeWidth={2} fill="url(#gzStdGrad)" />
                  <Area type="monotone" dataKey="zoneMins" stroke="#0C831F" strokeWidth={2.5} fill="url(#gzZoneGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap gap-4 text-xs font-semibold text-gray-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#0C831F]" /> Gaon Zaika Zone Dispatch
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#FC8019]" /> Typical Citywide Pooling
              </span>
            </div>
          </div>

          {/* Fair Local Economy Bar Chart */}
          <div className="bg-white rounded-3xl border border-gray-200 p-6 shadow-sm space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-lg font-black text-gray-900">How Every ₹100 Stays Local</h3>
                <p className="text-xs text-gray-500">Illustrative community value split target per food order</p>
              </div>
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#FFF4EB] text-[#C2410C]">
                Local-First Model
              </span>
            </div>
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ECONOMY_DATA} layout="vertical" margin={{ top: 8, right: 20, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} unit="₹" domain={[0, 100]} />
                  <YAxis type="category" dataKey="label" width={125} tick={{ fontSize: 11.5, fill: '#334155', fontWeight: 600 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: 12, borderColor: '#E5E7EB', fontSize: 12 }}
                    formatter={(value: any) => [`₹${value} of every ₹100`, 'Share']}
                  />
                  <Bar dataKey="value" radius={[0, 10, 10, 0]} barSize={24}>
                    {ECONOMY_DATA.map((entry) => (
                      <Cell key={entry.label} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-xs text-gray-500">
              *Visual target model showing our commitment to keeping 90% of order value with local kitchens, farmers &amp; riders.
            </p>
          </div>
        </div>

        {/* 4. Engineering & Innovation Bento Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {INNOVATION_CARDS.map((card) => (
            <SpotlightCard
              key={card.title}
              spotlightColor="rgba(252,128,25,0.1)"
              className="bg-[#FFF9F3] rounded-3xl border border-orange-100 p-6 space-y-3"
            >
              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${card.tone}`}>
                <card.icon className="w-5 h-5" />
              </div>
              <h4 className="text-base font-extrabold text-gray-900">{card.title}</h4>
              <p className="text-sm text-gray-600 leading-relaxed">{card.desc}</p>
            </SpotlightCard>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TechAndImpact;
