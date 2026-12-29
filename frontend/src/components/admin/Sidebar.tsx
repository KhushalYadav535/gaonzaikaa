import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAdminSession } from './AdminSessionContext';
import {
  FaTachometerAlt,
  FaUsers,
  FaStore,
  FaClipboardList,
  FaSignOutAlt,
  FaChartBar,
  FaTruck,
  FaClipboardCheck,
  FaGift,
  FaHeadset,
  FaBell,
  FaMapMarkerAlt,
  FaTag,
  FaRupeeSign,
  FaMoneyBillWave,
  FaImage,
  FaUndo,
  FaCog,
  FaHandshake,
  FaChartLine,
  FaHistory,
  FaLayerGroup,
  FaBars,
  FaTimes,
  FaShoppingBasket,
  FaUserShield,
} from 'react-icons/fa';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  permission?: string;
  badge?: string;
  superAdminOnly?: boolean;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: 'Overview',
    items: [
      { to: '/admin', label: 'Dashboard', icon: <FaTachometerAlt />, permission: 'read' },
      { to: '/admin/live-map', label: 'Live Map', icon: <FaMapMarkerAlt />, permission: 'manage_orders' },
      { to: '/admin/analytics', label: 'Analytics', icon: <FaChartBar />, permission: 'view_analytics' },
    ],
  },
  {
    title: 'Hyperlocal Zones',
    items: [
      { to: '/admin/zones', label: 'Zones & Launch', icon: <FaLayerGroup />, permission: 'write', badge: 'NEW' },
      { to: '/admin/villages', label: 'Service Areas', icon: <FaMapMarkerAlt />, permission: 'write' },
    ],
  },
  {
    title: 'Operations',
    items: [
      { to: '/admin/orders', label: 'Orders', icon: <FaClipboardList />, permission: 'manage_orders' },
      { to: '/admin/daily-order', label: 'Daily Orders', icon: <FaClipboardCheck />, permission: 'manage_orders' },
      { to: '/admin/disputes', label: 'Refunds & Disputes', icon: <FaUndo />, permission: 'manage_orders' },
    ],
  },
  {
    title: 'Catalog & Fleet',
    items: [
      { to: '/admin/restaurants', label: 'Restaurants', icon: <FaStore />, permission: 'manage_restaurants' },
      { to: '/admin/onboarding', label: 'Onboarding', icon: <FaClipboardCheck />, permission: 'manage_restaurants' },
      { to: '/admin/delivery-staff', label: 'Delivery Fleet', icon: <FaTruck />, permission: 'manage_users' },
      { to: '/admin/gaon-mart-categories', label: 'Mart Categories', icon: <FaShoppingBasket />, permission: 'write' },
      { to: '/admin/gaon-mart-items', label: 'Mart Items', icon: <FaClipboardList />, permission: 'write' },
    ],
  },
  {
    title: 'Growth & Finance',
    items: [
      { to: '/admin/offers', label: 'Offers', icon: <FaTag />, permission: 'write' },
      { to: '/admin/coupons', label: 'Coupons', icon: <FaGift />, permission: 'write' },
      { to: '/admin/banners', label: 'App Banners', icon: <FaImage />, permission: 'write' },
      { to: '/admin/notifications', label: 'Notifications', icon: <FaBell />, permission: 'write' },
      { to: '/admin/affiliates', label: 'Affiliates', icon: <FaHandshake />, permission: 'write' },
      { to: '/admin/earnings', label: 'Earnings', icon: <FaRupeeSign />, permission: 'view_analytics' },
      { to: '/admin/payouts', label: 'Payouts', icon: <FaMoneyBillWave />, permission: 'view_analytics' },
      { to: '/admin/dummy-dashboard', label: 'Marketing (Demo)', icon: <FaChartLine />, permission: 'read', badge: 'DEMO' },
    ],
  },
  {
    title: 'System & People',
    items: [
      { to: '/admin/customers', label: 'Customers', icon: <FaUsers />, permission: 'manage_users' },
      { to: '/admin/users', label: 'Vendors & Users', icon: <FaUsers />, permission: 'manage_users' },
      { to: '/admin/sub-admins', label: 'Sub-Admins', icon: <FaUserShield />, superAdminOnly: true },
      { to: '/admin/audit-logs', label: 'Audit Logs', icon: <FaHistory />, superAdminOnly: true },
      { to: '/admin/settings', label: 'Global Settings', icon: <FaCog />, permission: 'write' },
      { to: '/admin/support', label: 'Support', icon: <FaHeadset />, permission: 'read' },
    ],
  },
];

const Sidebar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isLoggedIn, adminName, adminRole, adminPermissions, logout } = useAdminSession();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const canSee = (item: NavItem) => {
    if (item.superAdminOnly) return isLoggedIn && adminRole === 'super_admin';
    if (adminRole === 'super_admin') return true;
    if (!item.permission) return true;
    return adminPermissions?.includes(item.permission);
  };

  return (
    <>
      {/* Mobile Topbar */}
      <div className="md:hidden flex items-center justify-between bg-white border-b border-gray-200 px-4 py-3 sticky top-0 z-40">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-orange-500 text-white flex items-center justify-center font-black text-sm shadow-sm">
            GZ
          </div>
          <div>
            <div className="font-bold text-sm text-gray-900 leading-tight">Gaon Zaika</div>
            <div className="text-[11px] text-gray-500 leading-tight">Ops Console</div>
          </div>
        </div>
        <button
          className="p-2 rounded-lg text-gray-700 hover:bg-gray-100"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {open ? <FaTimes /> : <FaBars />}
        </button>
      </div>

      {/* Desktop Sticky Sidebar / Mobile Drawer */}
      <aside
        className={`bg-white border-r border-gray-200 flex flex-col justify-between fixed md:sticky top-0 left-0 z-50 w-64 h-screen transition-transform duration-200 ${
          open ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        } md:translate-x-0 shrink-0`}
      >
        {/* Brand Header */}
        <div className="px-4 py-4 border-b border-gray-100 flex items-center justify-between">
          <Link to="/admin" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 text-white flex items-center justify-center font-black text-sm shadow-sm">
              GZ
            </div>
            <div>
              <div className="font-extrabold text-sm text-gray-900 leading-tight tracking-tight">Gaon Zaika</div>
              <div className="text-[11px] font-medium text-orange-600 leading-tight">Hyperlocal Ops</div>
            </div>
          </Link>
          <button
            className="md:hidden p-1.5 rounded-lg text-gray-500 hover:bg-gray-100"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          >
            <FaTimes />
          </button>
        </div>

        {/* Grouped Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
          {NAV_GROUPS.map((group) => {
            const visibleItems = group.items.filter(canSee);
            if (visibleItems.length === 0) return null;
            return (
              <div key={group.title}>
                <div className="px-2.5 mb-1.5 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                  {group.title}
                </div>
                <div className="space-y-0.5">
                  {visibleItems.map((item) => {
                    const active = location.pathname === item.to;
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setOpen(false)}
                        className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-sm font-medium transition ${
                          active
                            ? 'bg-orange-50 text-orange-700 border border-orange-200/70 shadow-sm'
                            : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900 border border-transparent'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span className={`text-sm shrink-0 ${active ? 'text-orange-600' : 'text-gray-400'}`}>
                            {item.icon}
                          </span>
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.badge && (
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${
                              item.badge === 'NEW'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-gray-100 text-gray-500'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        {/* Admin Footer */}
        {isLoggedIn && (
          <div className="p-3 border-t border-gray-100 bg-gray-50/70 space-y-2.5">
            <div className="flex items-center gap-2.5 px-2">
              <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-700 font-bold text-xs flex items-center justify-center shrink-0">
                {(adminName || 'A').slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-gray-900 truncate">{adminName || 'Admin'}</div>
                <div className="text-[11px] text-gray-500 capitalize truncate">
                  {(adminRole || 'admin').replace('_', ' ')}
                </div>
              </div>
            </div>
            <button
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200/70 transition"
              onClick={handleLogout}
            >
              <FaSignOutAlt /> Sign Out
            </button>
          </div>
        )}
      </aside>

      {/* Mobile Overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-[1px] z-40 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}
    </>
  );
};

export default Sidebar;
