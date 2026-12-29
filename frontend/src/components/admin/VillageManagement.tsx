import React from 'react';
import { Link } from 'react-router-dom';
import { FaLayerGroup, FaArrowRight, FaMapMarkerAlt, FaCheckCircle } from 'react-icons/fa';

const VillageManagement: React.FC = () => {
  return (
    <div className="p-4 md:p-8 bg-[#F6F7F9] min-h-screen">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-gray-200 shadow-sm p-8 text-center space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center mx-auto">
          <FaLayerGroup className="text-3xl" />
        </div>
        <div className="space-y-2">
          <span className="inline-block text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            Upgraded to Hyperlocal Zones
          </span>
          <h1 className="text-2xl font-extrabold text-gray-900">
            Service Areas Now Live in Zones & Launch Control
          </h1>
          <p className="text-sm text-gray-600 max-w-xl mx-auto leading-relaxed">
            The old villages screen was connected to a missing endpoint. All area launches, GPS radius geofences, restaurant mapping, rider zone assignment, launch checklists, and waitlist tracking now run end-to-end inside <strong>Zones & Launch Control</strong>.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left pt-2">
          <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-100 text-xs space-y-1">
            <FaMapMarkerAlt className="text-orange-500 text-base" />
            <div className="font-bold text-gray-900">Interactive Zone Map</div>
            <div className="text-gray-500">Live coverage circles & pin serviceability tester</div>
          </div>
          <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-100 text-xs space-y-1">
            <FaCheckCircle className="text-emerald-600 text-base" />
            <div className="font-bold text-gray-900">Launch Checklist</div>
            <div className="text-gray-500">Block going live until kitchens & riders are ready</div>
          </div>
          <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-100 text-xs space-y-1">
            <FaLayerGroup className="text-blue-600 text-base" />
            <div className="font-bold text-gray-900">Zone-Scoped Riders</div>
            <div className="text-gray-500">Orders route strictly to assigned area riders</div>
          </div>
        </div>

        <div className="pt-2">
          <Link
            to="/admin/zones"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold shadow-sm transition"
          >
            Open Zones & Launch Control <FaArrowRight />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default VillageManagement;
