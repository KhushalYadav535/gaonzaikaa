import React, { useState, useEffect, useCallback } from 'react';
import {
  MapContainer,
  TileLayer,
  Circle,
  Marker,
  Popup,
  useMapEvents,
} from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  FaLayerGroup,
  FaPlus,
  FaEdit,
  FaTrash,
  FaCheckCircle,
  FaExclamationCircle,
  FaStore,
  FaTruck,
  FaMagic,
  FaCrosshairs,
  FaPlay,
  FaPause,
  FaClock,
  FaTimes,
  FaSearchLocation,
  FaUsers,
} from 'react-icons/fa';
import { adminAPI } from '../../services/api';

// Custom clean circular Leaflet markers (avoids broken Vite default marker assets)
const makeDotIcon = (label: string, bg: string) =>
  L.divIcon({
    className: '',
    html: `<div style="width:24px;height:24px;border-radius:9999px;background:${bg};color:#fff;font-size:11px;font-weight:800;display:flex;align-items:center;justify-content:center;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.25);">${label}</div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });

const restaurantIcon = makeDotIcon('R', '#FC8019');
const riderOnlineIcon = makeDotIcon('D', '#0C831F');
const riderOfflineIcon = makeDotIcon('D', '#64748B');
const testPinIcon = makeDotIcon('?', '#2563EB');

const STATUS_META: Record<string, { label: string; bg: string; text: string; border: string; ring: string }> = {
  live: { label: 'LIVE', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', ring: '#0C831F' },
  coming_soon: { label: 'COMING SOON', bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', ring: '#D97706' },
  draft: { label: 'DRAFT', bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-200', ring: '#64748B' },
  paused: { label: 'PAUSED', bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200', ring: '#DC2626' },
};

const LAUNCH_PLAYBOOK = [
  { step: '1', title: 'Draw Zone', desc: 'Pick GPS center & delivery radius' },
  { step: '2', title: 'Seed Kitchens', desc: 'Onboard & assign restaurants + menus' },
  { step: '3', title: 'Assign Fleet', desc: 'Map zone riders for scoped dispatch' },
  { step: '4', title: 'Set Rules', desc: 'Fee, free threshold, surge & hours' },
  { step: '5', title: 'Test & Launch', desc: 'Run checklist & switch to LIVE' },
];

const emptyForm = {
  name: '',
  code: '',
  description: '',
  city: '',
  state: 'Uttar Pradesh',
  lat: '25.5071',
  lng: '82.2920',
  radiusKm: '5',
  foodEnabled: true,
  martEnabled: true,
  foodRadiusKm: '6',
  martRadiusKm: '3',
  color: '#FC8019',
  status: 'draft',
  baseDeliveryFee: '20',
  freeDeliveryThreshold: '299',
  minOrderAmount: '100',
  surgeFee: '15',
  isRainModeActive: false,
  estimatedMinMins: '25',
  estimatedMaxMins: '40',
  openTime: '08:00',
  closeTime: '22:30',
  targetRestaurants: '3',
  targetRiders: '2',
};

function MapClickHandler({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onPick(Number(e.latlng.lat.toFixed(6)), Number(e.latlng.lng.toFixed(6)));
    },
  });
  return null;
}

const ZoneManagement: React.FC = () => {
  const [zones, setZones] = useState<any[]>([]);
  const [summary, setSummary] = useState({
    totalZones: 0,
    liveZones: 0,
    comingSoonZones: 0,
    draftZones: 0,
    pausedZones: 0,
    totalWaitlist: 0,
    unassignedRestaurants: 0,
    unassignedRiders: 0,
  });
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [riders, setRiders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Interactive map serviceability tester
  const [pickMode, setPickMode] = useState<'none' | 'zone_center' | 'test_pin'>('test_pin');
  const [testCoords, setTestCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [testResult, setTestResult] = useState<any>(null);

  const notify = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const loadAll = useCallback(async () => {
    try {
      setLoading(true);
      const [zRes, rRes, dRes] = await Promise.all([
        adminAPI.getZones(),
        adminAPI.getRestaurants({ limit: 200 }),
        adminAPI.getUsers({ role: 'delivery', limit: 200 }),
      ]);
      if (zRes.data?.success) {
        setZones(zRes.data.data || []);
        if (zRes.data.summary) setSummary(zRes.data.summary);
      }
      if (rRes.data?.success) setRestaurants(rRes.data.data || []);
      if (dRes.data?.success) setRiders(Array.isArray(dRes.data.data) ? dRes.data.data : []);
    } catch (err: any) {
      notify(err.response?.data?.message || 'Failed to load zone data', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleMapClick = async (lat: number, lng: number) => {
    if (pickMode === 'zone_center') {
      setForm((f) => ({ ...f, lat: String(lat), lng: String(lng) }));
      notify(`Picked zone center: ${lat}, ${lng}`);
      return;
    }
    setTestCoords({ lat, lng });
    try {
      const res = await adminAPI.checkZoneServiceability(lat, lng);
      setTestResult(res.data);
    } catch {
      notify('Serviceability check failed', 'error');
    }
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
    setPickMode('zone_center');
  };

  const openEdit = (zone: any) => {
    const [lng, lat] = zone.center?.coordinates || [82.292, 25.5071];
    const s = zone.settings || {};
    setEditingId(zone._id);
    setForm({
      name: zone.name || '',
      code: zone.code || '',
      description: zone.description || '',
      city: zone.city || '',
      state: zone.state || '',
      lat: String(lat),
      lng: String(lng),
      radiusKm: String(zone.radiusKm ?? 5),
      foodEnabled: s.foodEnabled !== false,
      martEnabled: s.martEnabled !== false,
      foodRadiusKm: String(s.foodRadiusKm ?? zone.radiusKm ?? 6),
      martRadiusKm: String(s.martRadiusKm ?? zone.radiusKm ?? 3),
      color: zone.color || '#FC8019',
      status: zone.status || 'draft',
      baseDeliveryFee: String(s.baseDeliveryFee ?? 20),
      freeDeliveryThreshold: String(s.freeDeliveryThreshold ?? 0),
      minOrderAmount: String(s.minOrderAmount ?? 100),
      surgeFee: String(s.surgeFee ?? 0),
      isRainModeActive: Boolean(s.isRainModeActive),
      estimatedMinMins: String(s.estimatedMinMins ?? 25),
      estimatedMaxMins: String(s.estimatedMaxMins ?? 40),
      openTime: s.openTime || '08:00',
      closeTime: s.closeTime || '22:30',
      targetRestaurants: String(s.targetRestaurants ?? 3),
      targetRiders: String(s.targetRiders ?? 2),
    });
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = {
        name: form.name.trim(),
        code: form.code.trim().toUpperCase(),
        description: form.description.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        lat: Number(form.lat),
        lng: Number(form.lng),
        radiusKm: Number(form.radiusKm),
        color: form.color,
        status: form.status,
        settings: {
          foodEnabled: Boolean(form.foodEnabled),
          martEnabled: Boolean(form.martEnabled),
          foodRadiusKm: form.foodRadiusKm ? Number(form.foodRadiusKm) : null,
          martRadiusKm: form.martRadiusKm ? Number(form.martRadiusKm) : null,
          baseDeliveryFee: Number(form.baseDeliveryFee),
          freeDeliveryThreshold: Number(form.freeDeliveryThreshold),
          minOrderAmount: Number(form.minOrderAmount),
          surgeFee: Number(form.surgeFee),
          isRainModeActive: form.isRainModeActive,
          estimatedMinMins: Number(form.estimatedMinMins),
          estimatedMaxMins: Number(form.estimatedMaxMins),
          openTime: form.openTime,
          closeTime: form.closeTime,
          targetRestaurants: Number(form.targetRestaurants),
          targetRiders: Number(form.targetRiders),
        },
      };
      if (editingId) {
        await adminAPI.updateZone(editingId, payload);
        notify('Zone updated successfully');
      } else {
        await adminAPI.createZone(payload);
        notify('New zone created in launch pipeline');
      }
      setShowModal(false);
      setPickMode('test_pin');
      await loadAll();
    } catch (err: any) {
      notify(err.response?.data?.message || 'Failed to save zone', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleService = async (zone: any, key: 'foodEnabled' | 'martEnabled') => {
    const currentVal = zone.settings?.[key] !== false;
    setBusy(true);
    try {
      await adminAPI.toggleZoneServices(zone._id, { [key]: !currentVal });
      notify(
        `${key === 'foodEnabled' ? 'Food Delivery' : 'Gaon Mart'} ${!currentVal ? 'enabled' : 'paused'} in ${zone.name}`
      );
      await loadAll();
    } catch (err: any) {
      notify(err.response?.data?.message || 'Failed to toggle service', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleStatusChange = async (zone: any, status: 'draft' | 'coming_soon' | 'live' | 'paused', force = false) => {
    setBusy(true);
    try {
      await adminAPI.updateZoneStatus(zone._id, status, force);
      notify(`${zone.name} is now ${status.replace('_', ' ').toUpperCase()}`);
      await loadAll();
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to change zone status';
      if (status === 'live' && !force && err.response?.data?.readiness) {
        const proceed = window.confirm(
          `${msg}\n\nPassed ${err.response.data.readiness.passedCount}/${err.response.data.readiness.totalChecks} checks.\n\nDo you want to FORCE launch this zone anyway?`
        );
        if (proceed) {
          setBusy(false);
          return handleStatusChange(zone, 'live', true);
        }
      } else {
        notify(msg, 'error');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (zone: any) => {
    if (!window.confirm(`Archive zone "${zone.name}"? Linked restaurants and riders will become unassigned.`)) return;
    setBusy(true);
    try {
      await adminAPI.deleteZone(zone._id);
      notify('Zone archived');
      await loadAll();
    } catch (err: any) {
      notify(err.response?.data?.message || 'Failed to delete zone', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleAutoAssign = async () => {
    setBusy(true);
    try {
      const res = await adminAPI.autoAssignZones();
      notify(res.data?.message || 'Auto-assignment complete');
      await loadAll();
    } catch (err: any) {
      notify(err.response?.data?.message || 'Auto-assign failed', 'error');
    } finally {
      setBusy(false);
    }
  };

  const defaultCenter: [number, number] = (() => {
    if (zones.length > 0 && zones[0].center?.coordinates) {
      const [lng, lat] = zones[0].center.coordinates;
      return [lat, lng];
    }
    const r = restaurants.find((x) => x.location?.coordinates?.[0] && x.location?.coordinates?.[1]);
    if (r) return [r.location.coordinates[1], r.location.coordinates[0]];
    return [25.5071, 82.292];
  })();

  return (
    <div className="p-4 md:p-7 space-y-6 bg-[#F6F7F9] min-h-screen">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed top-5 right-5 z-[1000] flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-xl text-sm font-semibold text-white ${
            toast.type === 'success' ? 'bg-emerald-600' : 'bg-red-600'
          }`}
        >
          {toast.type === 'success' ? <FaCheckCircle /> : <FaExclamationCircle />}
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
              <FaLayerGroup className="text-lg" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Hyperlocal Zones & Launch Control</h1>
              <p className="text-xs sm:text-sm text-gray-500">
                Zomato/Swiggy-style geofenced rollout, launch readiness checklist & zone-scoped rider dispatch
              </p>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleAutoAssign}
            disabled={busy || zones.length === 0}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-gray-200 text-gray-800 text-sm font-semibold hover:bg-gray-50 disabled:opacity-50 shadow-sm transition"
          >
            <FaMagic className="text-orange-500" /> Auto-Assign by GPS
          </button>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold shadow-sm transition"
          >
            <FaPlus /> Launch New Zone
          </button>
        </div>
      </div>

      {/* Zomato / Swiggy 5-Step Launch Playbook */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
        <div className="text-[11px] font-bold uppercase tracking-wider text-orange-600 mb-3">
          How to Start Services in a New Area (Zomato / Swiggy / Toing Playbook)
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {LAUNCH_PLAYBOOK.map((p) => (
            <div key={p.step} className="flex items-start gap-2.5 p-2.5 rounded-xl bg-orange-50/50 border border-orange-100">
              <div className="w-6 h-6 rounded-full bg-orange-500 text-white text-xs font-black flex items-center justify-center shrink-0">
                {p.step}
              </div>
              <div>
                <div className="text-xs font-bold text-gray-900">{p.title}</div>
                <div className="text-[11px] text-gray-600 leading-snug">{p.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
          <div className="text-xs font-semibold text-gray-500">Live Zones</div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1">{summary.liveZones}</div>
          <div className="text-[11px] text-gray-400 mt-0.5">of {summary.totalZones} total zones</div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
          <div className="text-xs font-semibold text-gray-500">Coming Soon</div>
          <div className="text-2xl font-extrabold text-amber-600 mt-1">{summary.comingSoonZones}</div>
          <div className="text-[11px] text-gray-400 mt-0.5">{summary.draftZones} draft • {summary.pausedZones} paused</div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
          <div className="text-xs font-semibold text-gray-500">Waitlist Demand</div>
          <div className="text-2xl font-extrabold text-blue-600 mt-1 flex items-center gap-2">
            <FaUsers className="text-base" /> {summary.totalWaitlist}
          </div>
          <div className="text-[11px] text-gray-400 mt-0.5">customer location requests</div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
          <div className="text-xs font-semibold text-gray-500">Unassigned Partners</div>
          <div className="text-2xl font-extrabold text-gray-900 mt-1">
            {summary.unassignedRestaurants + summary.unassignedRiders}
          </div>
          <div className="text-[11px] text-gray-400 mt-0.5">
            {summary.unassignedRestaurants} restaurants • {summary.unassignedRiders} riders
          </div>
        </div>
      </div>

      {/* Interactive Coverage Map + Serviceability Tester */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="px-4 py-3 border-b border-gray-100 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-gray-900">
            <FaSearchLocation className="text-orange-500" />
            Live Zone Coverage Map
          </div>
          <div className="flex items-center gap-2 text-xs">
            <button
              onClick={() => setPickMode('test_pin')}
              className={`px-3 py-1.5 rounded-lg font-semibold border transition ${
                pickMode === 'test_pin'
                  ? 'bg-blue-50 border-blue-300 text-blue-700'
                  : 'bg-white border-gray-200 text-gray-600'
              }`}
            >
              <FaCrosshairs className="inline mr-1" /> Test Customer Pin
            </button>
            <span className="text-gray-400 hidden sm:inline">Click anywhere on the map</span>
          </div>
        </div>
        <div className="h-[340px] w-full relative">
          <MapContainer center={defaultCenter} zoom={12} style={{ height: '100%', width: '100%' }}>
            <TileLayer
              attribution='&copy; OpenStreetMap'
              url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
            />
            <MapClickHandler onPick={handleMapClick} />
            {zones.map((z) => {
              const [lng, lat] = z.center?.coordinates || [0, 0];
              if (!lat && !lng) return null;
              const ringColor = STATUS_META[z.status]?.ring || z.color || '#FC8019';
              const s = z.settings || {};
              const foodR = Number(s.foodRadiusKm) > 0 ? Number(s.foodRadiusKm) : z.radiusKm || 5;
              const martR = Number(s.martRadiusKm) > 0 ? Number(s.martRadiusKm) : z.radiusKm || 5;
              return (
                <React.Fragment key={z._id}>
                  <Circle
                    center={[lat, lng]}
                    radius={foodR * 1000}
                    pathOptions={{ color: ringColor, fillColor: ringColor, fillOpacity: 0.11, weight: 2.5 }}
                  >
                    <Popup>
                      <div className="text-xs">
                        <div className="font-bold">{z.name} ({z.code})</div>
                        <div>Status: {z.status.toUpperCase()}</div>
                        <div>Food: {s.foodEnabled !== false ? `ON (${foodR} km)` : 'OFF'}</div>
                        <div>Mart: {s.martEnabled !== false ? `ON (${martR} km)` : 'OFF'}</div>
                        <div>Fee: ₹{s.baseDeliveryFee ?? 20}</div>
                      </div>
                    </Popup>
                  </Circle>
                  {s.martEnabled !== false && martR !== foodR && (
                    <Circle
                      center={[lat, lng]}
                      radius={martR * 1000}
                      pathOptions={{ color: '#0C831F', fillColor: '#0C831F', fillOpacity: 0.14, weight: 2, dashArray: '6 5' }}
                    />
                  )}
                </React.Fragment>
              );
            })}
            {restaurants.map((r) => {
              const coords = r.location?.coordinates;
              if (!coords || (!coords[0] && !coords[1])) return null;
              return (
                <Marker key={r._id} position={[coords[1], coords[0]]} icon={restaurantIcon}>
                  <Popup>
                    <div className="text-xs">
                      <div className="font-bold">{r.name}</div>
                      <div>Zone: {r.zoneId?.name || 'Unassigned'}</div>
                      <div>{r.isOpen ? 'Open' : 'Closed'}</div>
                    </div>
                  </Popup>
                </Marker>
              );
            })}
            {riders.map((d) => {
              const coords = d.currentLocation?.coordinates;
              if (!coords || (!coords[0] && !coords[1])) return null;
              return (
                <Marker
                  key={d._id}
                  position={[coords[1], coords[0]]}
                  icon={d.isOnline ? riderOnlineIcon : riderOfflineIcon}
                >
                  <Popup>
                    <div className="text-xs">
                      <div className="font-bold">{d.name}</div>
                      <div>{d.isOnline ? 'Online' : 'Offline'} • {d.zoneId?.name || 'Unassigned'}</div>
                    </div>
                  </Popup>
                </Marker>
              );
            })}
            {testCoords && (
              <Marker position={[testCoords.lat, testCoords.lng]} icon={testPinIcon}>
                <Popup>
                  <div className="text-xs font-semibold">
                    Test Pin ({testCoords.lat}, {testCoords.lng})
                  </div>
                </Popup>
              </Marker>
            )}
          </MapContainer>
        </div>

        {/* Serviceability Result Strip */}
        {testResult && (
          <div
            className={`px-4 py-3 border-t text-xs sm:text-sm flex flex-wrap items-center justify-between gap-2 ${
              testResult.state === 'live'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : testResult.state === 'coming_soon'
                  ? 'bg-amber-50 border-amber-200 text-amber-800'
                  : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            <div className="font-semibold flex flex-wrap items-center gap-2">
              {testResult.state === 'live' && (
                <>
                  <span>
                    {testResult.zone.name} ({testResult.distanceKm} km) • Fee ₹{testResult.zone.deliveryFee} • ETA {testResult.zone.eta}
                  </span>
                  {testResult.services && (
                    <>
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${testResult.services.food?.serviceable ? 'bg-orange-100 text-orange-800' : 'bg-gray-200 text-gray-600'}`}>
                        Food: {testResult.services.food?.serviceable ? 'LIVE' : testResult.services.food?.state?.replace('_', ' ').toUpperCase()}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${testResult.services.mart?.serviceable ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'}`}>
                        Mart: {testResult.services.mart?.serviceable ? 'LIVE' : testResult.services.mart?.state?.replace('_', ' ').toUpperCase()}
                      </span>
                    </>
                  )}
                </>
              )}
              {testResult.state === 'coming_soon' &&
                `COMING SOON — ${testResult.message} (${testResult.distanceKm} km away)`}
              {testResult.state === 'paused' && `PAUSED — ${testResult.message}`}
              {testResult.state === 'outside_zone' &&
                `NOT SERVICEABLE — ${testResult.message}${
                  testResult.nearestLiveZone
                    ? ` (Nearest live: ${testResult.nearestLiveZone.name}, ${testResult.nearestLiveZone.distanceKm} km)`
                    : ''
                }`}
            </div>
            <button onClick={() => setTestResult(null)} className="text-xs underline">
              Clear
            </button>
          </div>
        )}
      </div>

      {/* Zones Grid */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center text-gray-500 text-sm">
          Loading hyperlocal zones...
        </div>
      ) : zones.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-12 text-center space-y-3">
          <FaLayerGroup className="text-4xl text-orange-300 mx-auto" />
          <h3 className="text-lg font-bold text-gray-900">No Delivery Zones Configured Yet</h3>
          <p className="text-sm text-gray-500 max-w-md mx-auto">
            Create your first zone (e.g. Kaliasot Main, 5 km radius) to unlock zone-wise fees, launch readiness checklists, and zone-scoped rider order dispatch.
          </p>
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold shadow-sm"
          >
            <FaPlus /> Create First Zone
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {zones.map((z) => {
            const meta = STATUS_META[z.status] || STATUS_META.draft;
            const r = z.readiness || { score: 0, passedCount: 0, totalChecks: 6, readyToLaunch: false, checks: [], stats: {} };
            const isExpanded = expandedId === z._id;
            return (
              <div key={z._id} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-5 space-y-4">
                  {/* Top Row */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="w-3 h-3 rounded-full shrink-0" style={{ background: meta.ring }} />
                        <h3 className="text-base font-extrabold text-gray-900 truncate">{z.name}</h3>
                        <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-gray-100 text-gray-600">
                          {z.code}
                        </span>
                        <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${meta.bg} ${meta.text} ${meta.border}`}>
                          {meta.label}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Food {z.settings?.foodRadiusKm || z.radiusKm} km • Mart {z.settings?.martRadiusKm || z.radiusKm} km • ₹{z.settings?.baseDeliveryFee ?? 20} fee • Free ≥ ₹{z.settings?.freeDeliveryThreshold ?? 0}
                      </p>
                      {/* Independent Food Delivery vs Gaon Mart Toggles */}
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleToggleService(z, 'foodEnabled')}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition ${
                            z.settings?.foodEnabled !== false
                              ? 'bg-orange-50 text-orange-700 border-orange-300'
                              : 'bg-gray-100 text-gray-500 border-gray-200 line-through'
                          }`}
                        >
                          Food: {z.settings?.foodEnabled !== false ? 'ON' : 'OFF'}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleToggleService(z, 'martEnabled')}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition ${
                            z.settings?.martEnabled !== false
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                              : 'bg-gray-100 text-gray-500 border-gray-200 line-through'
                          }`}
                        >
                          Gaon Mart: {z.settings?.martEnabled !== false ? 'ON' : 'OFF'}
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => openEdit(z)}
                        className="p-2 rounded-lg text-gray-600 hover:bg-gray-100"
                        title="Edit Zone"
                      >
                        <FaEdit />
                      </button>
                      <button
                        onClick={() => handleDelete(z)}
                        className="p-2 rounded-lg text-red-500 hover:bg-red-50"
                        title="Archive Zone"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>

                  {/* Stats Row */}
                  <div className="grid grid-cols-4 gap-2 text-center">
                    <div className="bg-orange-50/60 rounded-xl p-2">
                      <div className="text-sm font-extrabold text-orange-700 flex items-center justify-center gap-1">
                        <FaStore className="text-xs" /> {r.stats?.openRestaurantsCount ?? 0}/{r.stats?.restaurantsCount ?? 0}
                      </div>
                      <div className="text-[10px] font-semibold text-gray-500">Kitchens Open</div>
                    </div>
                    <div className="bg-emerald-50/60 rounded-xl p-2">
                      <div className="text-sm font-extrabold text-emerald-700 flex items-center justify-center gap-1">
                        <FaTruck className="text-xs" /> {r.stats?.onlineRidersCount ?? 0}/{r.stats?.ridersCount ?? 0}
                      </div>
                      <div className="text-[10px] font-semibold text-gray-500">Riders Online</div>
                    </div>
                    <div className="bg-blue-50/60 rounded-xl p-2">
                      <div className="text-sm font-extrabold text-blue-700">{z.activeOrdersCount ?? 0}</div>
                      <div className="text-[10px] font-semibold text-gray-500">Active Orders</div>
                    </div>
                    <div className="bg-amber-50/60 rounded-xl p-2">
                      <div className="text-sm font-extrabold text-amber-700">{z.waitlistCount ?? 0}</div>
                      <div className="text-[10px] font-semibold text-gray-500">Waitlist</div>
                    </div>
                  </div>

                  {/* Readiness Progress */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-gray-700">
                        Launch Readiness ({r.passedCount}/{r.totalChecks} checks)
                      </span>
                      <button
                        onClick={() => setExpandedId(isExpanded ? null : z._id)}
                        className="font-semibold text-orange-600 hover:underline"
                      >
                        {isExpanded ? 'Hide checklist' : 'View checklist'}
                      </button>
                    </div>
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${r.readyToLaunch ? 'bg-emerald-500' : 'bg-amber-500'}`}
                        style={{ width: `${r.score}%` }}
                      />
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="bg-gray-50 rounded-xl p-3 space-y-2 border border-gray-100">
                      {r.checks.map((c: any) => (
                        <div key={c.key} className="flex items-start gap-2 text-xs">
                          {c.passed ? (
                            <FaCheckCircle className="text-emerald-600 mt-0.5 shrink-0" />
                          ) : (
                            <FaExclamationCircle className={`mt-0.5 shrink-0 ${c.critical ? 'text-red-500' : 'text-amber-500'}`} />
                          )}
                          <div>
                            <div className={`font-semibold ${c.passed ? 'text-gray-800' : 'text-gray-700'}`}>
                              {c.label} {!c.critical && <span className="text-[10px] text-gray-400">(recommended)</span>}
                            </div>
                            <div className="text-[11px] text-gray-500">{c.detail}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Lifecycle Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-100">
                    {z.status !== 'live' && (
                      <button
                        onClick={() => handleStatusChange(z, 'live')}
                        disabled={busy}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
                      >
                        <FaPlay className="text-[10px]" /> Go Live
                      </button>
                    )}
                    {z.status !== 'coming_soon' && z.status !== 'live' && (
                      <button
                        onClick={() => handleStatusChange(z, 'coming_soon')}
                        disabled={busy}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 text-xs font-bold transition"
                      >
                        <FaClock className="text-[10px]" /> Coming Soon
                      </button>
                    )}
                    {z.status === 'live' && (
                      <button
                        onClick={() => handleStatusChange(z, 'paused')}
                        disabled={busy}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold transition"
                      >
                        <FaPause className="text-[10px]" /> Pause Zone
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Zone Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 z-[1000] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white">
              <h2 className="text-lg font-extrabold text-gray-900">
                {editingId ? 'Edit Delivery Zone' : 'Create Hyperlocal Zone'}
              </h2>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-lg hover:bg-gray-100 text-gray-500">
                <FaTimes />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Zone Name *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Kaliasot Main"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-orange-400 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Zone Code *</label>
                  <input
                    required
                    disabled={Boolean(editingId)}
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                    placeholder="e.g. KLS-01"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm font-mono uppercase focus:ring-2 focus:ring-orange-400 outline-none disabled:bg-gray-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Center Latitude *</label>
                  <input
                    required
                    type="number"
                    step="any"
                    value={form.lat}
                    onChange={(e) => setForm({ ...form, lat: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Center Longitude *</label>
                  <input
                    required
                    type="number"
                    step="any"
                    value={form.lng}
                    onChange={(e) => setForm({ ...form, lng: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Default Radius (km)</label>
                  <input
                    type="number"
                    min="0.5"
                    max="50"
                    step="0.5"
                    value={form.radiusKm}
                    onChange={(e) => setForm({ ...form, radiusKm: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Launch Phase</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-white"
                  >
                    <option value="draft">Draft (Internal Setup)</option>
                    <option value="coming_soon">Coming Soon (Capture Waitlist)</option>
                    <option value="paused">Paused</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 border-t border-gray-100">
                <div className="text-xs font-bold text-gray-800 mb-2">Independent Service Controls (Zomato / Instamart Style)</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-orange-50/70 border border-orange-200 space-y-2">
                    <label className="flex items-center justify-between text-xs font-bold text-orange-800">
                      <span>Food Delivery Enabled</span>
                      <input
                        type="checkbox"
                        checked={form.foodEnabled}
                        onChange={(e) => setForm({ ...form, foodEnabled: e.target.checked })}
                      />
                    </label>
                    <div>
                      <label className="block text-[11px] font-semibold text-orange-700 mb-1">Food Radius (km)</label>
                      <input
                        type="number"
                        min="0.5"
                        max="50"
                        step="0.5"
                        value={form.foodRadiusKm}
                        onChange={(e) => setForm({ ...form, foodRadiusKm: e.target.value })}
                        className="w-full border border-orange-200 bg-white rounded-lg px-2.5 py-1.5 text-sm"
                      />
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2">
                    <label className="flex items-center justify-between text-xs font-bold text-emerald-800">
                      <span>Gaon Mart Enabled</span>
                      <input
                        type="checkbox"
                        checked={form.martEnabled}
                        onChange={(e) => setForm({ ...form, martEnabled: e.target.checked })}
                      />
                    </label>
                    <div>
                      <label className="block text-[11px] font-semibold text-emerald-700 mb-1">Mart Radius (km)</label>
                      <input
                        type="number"
                        min="0.5"
                        max="50"
                        step="0.5"
                        value={form.martRadiusKm}
                        onChange={(e) => setForm({ ...form, martRadiusKm: e.target.value })}
                        className="w-full border border-emerald-200 bg-white rounded-lg px-2.5 py-1.5 text-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-gray-100">
                <div className="text-xs font-bold text-gray-800 mb-2">Pricing, Hours & Launch Targets</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 mb-1">Base Fee (₹)</label>
                    <input type="number" min="0" value={form.baseDeliveryFee} onChange={(e) => setForm({ ...form, baseDeliveryFee: e.target.value })} className="w-full border border-gray-200 rounded-xl px-2.5 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 mb-1">Free ≥ (₹)</label>
                    <input type="number" min="0" value={form.freeDeliveryThreshold} onChange={(e) => setForm({ ...form, freeDeliveryThreshold: e.target.value })} className="w-full border border-gray-200 rounded-xl px-2.5 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 mb-1">Min Order (₹)</label>
                    <input type="number" min="0" value={form.minOrderAmount} onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })} className="w-full border border-gray-200 rounded-xl px-2.5 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 mb-1">Rain Surge (₹)</label>
                    <input type="number" min="0" value={form.surgeFee} onChange={(e) => setForm({ ...form, surgeFee: e.target.value })} className="w-full border border-gray-200 rounded-xl px-2.5 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 mb-1">Open Time</label>
                    <input type="time" value={form.openTime} onChange={(e) => setForm({ ...form, openTime: e.target.value })} className="w-full border border-gray-200 rounded-xl px-2.5 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 mb-1">Close Time</label>
                    <input type="time" value={form.closeTime} onChange={(e) => setForm({ ...form, closeTime: e.target.value })} className="w-full border border-gray-200 rounded-xl px-2.5 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 mb-1">Target Kitchens</label>
                    <input type="number" min="1" value={form.targetRestaurants} onChange={(e) => setForm({ ...form, targetRestaurants: e.target.value })} className="w-full border border-gray-200 rounded-xl px-2.5 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 mb-1">Target Riders</label>
                    <input type="number" min="1" value={form.targetRiders} onChange={(e) => setForm({ ...form, targetRiders: e.target.value })} className="w-full border border-gray-200 rounded-xl px-2.5 py-2 text-sm" />
                  </div>
                </div>
                <label className="flex items-center gap-2 mt-3 text-xs font-semibold text-gray-700">
                  <input
                    type="checkbox"
                    checked={form.isRainModeActive}
                    onChange={(e) => setForm({ ...form, isRainModeActive: e.target.checked })}
                  />
                  Enable Rain / Surge mode specifically for this zone
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold disabled:opacity-60"
                >
                  {busy ? 'Saving...' : editingId ? 'Save Changes' : 'Create Zone'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ZoneManagement;
