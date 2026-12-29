import React, { useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, Outlet } from 'react-router-dom';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import WhereWeServe from './components/WhereWeServe';
import TechAndImpact from './components/TechAndImpact';
import RoadmapAndFAQ from './components/RoadmapAndFAQ';
import About from './components/About';
import Menu from './components/Menu';
import Gallery from './components/Gallery';
import Contact from './components/Contact';
import Footer from './components/Footer';
import SmoothScroll from './components/motion/SmoothScroll';
import Sidebar from './components/admin/Sidebar';
import Login from './components/admin/Login';
import { AdminSessionProvider, useAdminSession } from './components/admin/AdminSessionContext';

// Route-level code splitting for public legal pages and admin modules
const PrivacyPolicy = lazy(() => import('./components/PrivacyPolicy'));
const TermsConditions = lazy(() => import('./components/TermsConditions'));
const RefundCancellationPolicy = lazy(() => import('./components/RefundCancellationPolicy'));
const DeleteAccount = lazy(() => import('./components/DeleteAccount'));

const Dashboard = lazy(() => import('./components/admin/Dashboard'));
const UserManagement = lazy(() => import('./components/admin/UserManagement'));
const RestaurantManagement = lazy(() => import('./components/admin/RestaurantManagement'));
const OrderManagement = lazy(() => import('./components/admin/OrderManagement'));
const Analytics = lazy(() => import('./components/admin/Analytics'));
const DeliveryStaffManagement = lazy(() => import('./components/admin/DeliveryStaffManagement'));
const RestaurantOnboarding = lazy(() => import('./components/admin/RestaurantOnboarding'));
const PayoutManagement = lazy(() => import('./components/admin/PayoutManagement'));
const BannerManagement = lazy(() => import('./components/admin/BannerManagement'));
const LiveMap = lazy(() => import('./components/admin/LiveMap'));
const DisputeManagement = lazy(() => import('./components/admin/DisputeManagement'));
const CouponManagement = lazy(() => import('./components/admin/CouponManagement'));
const SupportManagement = lazy(() => import('./components/admin/SupportManagement'));
const NotificationManagement = lazy(() => import('./components/admin/NotificationManagement'));
const VillageManagement = lazy(() => import('./components/admin/VillageManagement'));
const DailyOrder = lazy(() => import('./components/admin/DailyOrder'));
const AdminEarnings = lazy(() => import('./components/admin/AdminEarnings'));
const OffersManagement = lazy(() => import('./components/admin/OffersManagement'));
const SubAdminManagement = lazy(() => import('./components/admin/SubAdminManagement'));
const SystemSettings = lazy(() => import('./components/admin/SystemSettings'));
const AffiliateManagement = lazy(() => import('./components/admin/AffiliateManagement'));
const DummyDashboard = lazy(() => import('./components/admin/DummyDashboard'));
const AuditLogs = lazy(() => import('./components/admin/AuditLogs'));
const CustomerManagement = lazy(() => import('./components/admin/CustomerManagement'));
const GaonMartCategoryManagement = lazy(() => import('./components/admin/GaonMartCategoryManagement'));
const GaonMartItemManagement = lazy(() => import('./components/admin/GaonMartItemManagement'));
const ZoneManagement = lazy(() => import('./components/admin/ZoneManagement'));

const AdminUsers = UserManagement;
const AdminRestaurants = RestaurantManagement;
const AdminOrders = OrderManagement;

function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[260px] w-full">
      <div className="flex items-center gap-3 text-orange-600 font-medium text-sm">
        <div className="h-5 w-5 rounded-full border-2 border-orange-500 border-t-transparent animate-spin" />
        Loading…
      </div>
    </div>
  );
}

function ProtectedAdminLayout() {
  const { isLoggedIn, loading } = useAdminSession();
  const navigate = useNavigate();
  useEffect(() => {
    if (!loading && !isLoggedIn) navigate('/admin/login');
  }, [isLoggedIn, loading, navigate]);

  // Wait until localStorage check is done before rendering
  if (loading) return null;

  return (
    <div className="flex min-h-screen bg-[#F6F7F9]">
      <Sidebar />
      <div className="flex-1 min-w-0 bg-[#F6F7F9]">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </div>
    </div>
  );
}

function App() {
  return (
    <AdminSessionProvider>
      <div className="min-h-screen bg-orange-50">
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/admin/login" element={<Login />} />
            <Route path="/" element={
              <SmoothScroll>
                <Navbar />
                <Hero />
                <WhereWeServe />
                <TechAndImpact />
                <About />
                <Menu />
                <Gallery />
                <RoadmapAndFAQ />
                <Contact />
                <Footer />
              </SmoothScroll>
            } />
            <Route path="/privacy-policy" element={<><Navbar /><PrivacyPolicy /><Footer /></>} />
            <Route path="/terms-conditions" element={<><Navbar /><TermsConditions /><Footer /></>} />
            <Route path="/refund-cancellation" element={<><Navbar /><RefundCancellationPolicy /><Footer /></>} />
            <Route path="/delete-account" element={<><Navbar /><DeleteAccount /><Footer /></>} />
            {/* Admin Panel Nested Routes */}
            <Route path="/admin" element={<div className="admin-bg"><ProtectedAdminLayout /></div>}>
              <Route index element={<Dashboard />} />
              <Route path="dummy-dashboard" element={<DummyDashboard />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="daily-order" element={<DailyOrder />} />
              <Route path="delivery-staff" element={<DeliveryStaffManagement />} />
              <Route path="onboarding" element={<RestaurantOnboarding />} />
              <Route path="payouts" element={<PayoutManagement />} />
              <Route path="banners" element={<BannerManagement />} />
              <Route path="live-map" element={<LiveMap />} />
              <Route path="disputes" element={<DisputeManagement />} />
              <Route path="coupons" element={<CouponManagement />} />
              <Route path="support" element={<SupportManagement />} />
              <Route path="notifications" element={<NotificationManagement />} />
              <Route path="villages" element={<VillageManagement />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="sub-admins" element={<SubAdminManagement />} />
              <Route path="audit-logs" element={<AuditLogs />} />
              <Route path="customers" element={<CustomerManagement />} />
              <Route path="settings" element={<SystemSettings />} />
              <Route path="restaurants" element={<AdminRestaurants />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="gaon-mart-categories" element={<GaonMartCategoryManagement />} />
              <Route path="gaon-mart-items" element={<GaonMartItemManagement />} />
              <Route path="zones" element={<ZoneManagement />} />
              <Route path="earnings" element={<AdminEarnings />} />
              <Route path="offers" element={<OffersManagement />} />
              <Route path="affiliates" element={<AffiliateManagement />} />
            </Route>
          </Routes>
        </Suspense>
      </div>
    </AdminSessionProvider>
  );
}

export default App;