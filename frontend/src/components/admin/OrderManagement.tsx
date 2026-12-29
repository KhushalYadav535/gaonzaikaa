import React, { useState, useEffect } from 'react';
import Toast from './Toast';
import { FaSearch, FaUser, FaStore, FaInfoCircle, FaListUl, FaTruck, FaCheckCircle, FaClock, FaUtensils, FaTrash, FaTimes } from 'react-icons/fa';
import { adminAPI } from '../../services/api';
import { useAdminSession } from './AdminSessionContext';

interface Order {
  _id: string;
  orderId: string;
  restaurantId?: any;
  customerInfo: {
    name: string;
    phone: string;
    address: string;
    email?: string;
  };
  status: string;
  totalAmount: number;
  items?: { name: string; quantity: number; price: number; totalPrice: number }[];
  deliveryPersonId?: any;
  zoneId?: any;
  createdAt?: string;
  updatedAt?: string;
  // Populated fields
  restaurant?: { name: string; cuisine: string; zoneId?: any };
  deliveryPerson?: { name: string; phone: string; zoneId?: any };
}

const ORDER_STATUSES = [
  'Order Placed',
  'Accepted',
  'Preparing',
  'Ready for Delivery',
  'Out for Delivery',
  'Arriving Soon',
  'Delivered',
  'Cancelled',
];

const OrderManagement: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type?: 'success' | 'error' } | null>(null);
  const [deliveryStaff, setDeliveryStaff] = useState<{ _id: string; name: string; phone: string; isOnline?: boolean; zoneId?: any }[]>([]);
  const [zones, setZones] = useState<{ _id: string; name: string; code: string }[]>([]);
  const [zoneFilter, setZoneFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  // Details modal state
  const [showDetails, setShowDetails] = useState(false);
  const [detailsOrder, setDetailsOrder] = useState<Order | null>(null);
  // Delete modal state
  const [showDelete, setShowDelete] = useState(false);
  const [deleteOrder, setDeleteOrder] = useState<Order | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { adminRole, isLoggedIn } = useAdminSession();
  const isAdmin = isLoggedIn && (
    adminRole === 'super_admin' ||
    adminRole === 'admin' ||
    adminRole === 'restaurant_manager' ||
    adminRole === 'delivery_manager'
  );

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const response = await adminAPI.getOrders();
        console.log('Orders response:', response.data); // Debug log
        if (response.data.success) {
          setOrders(response.data.data || []);
        } else {
          setError('Failed to load orders.');
        }
      } catch (err: any) {
        console.error('Error fetching orders:', err); // Debug log
        setError(err.response?.data?.message || 'Failed to load orders.');
      } finally {
        setLoading(false);
      }
    };

    const fetchDeliveryStaff = async () => {
      try {
        const response = await adminAPI.getUsers({ role: 'delivery', limit: 100 });
        if (response.data.success) {
          setDeliveryStaff(response.data.data || []);
        }
      } catch (err) {
        console.error('Failed to load delivery staff', err);
      }
    };

    fetchOrders();
    fetchDeliveryStaff();
    adminAPI.getZones()
      .then((res) => { if (res.data?.success) setZones(res.data.data || []); })
      .catch(() => { });
  }, []);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      const response = await adminAPI.updateOrder(id, { status });

      if (response.data.success) {
        setOrders(orders => orders.map(order => order._id === id ? response.data.data : order));
        showToast('Order status updated successfully.');
      } else {
        showToast(response.data.message || 'Failed to update order status.', 'error');
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to update order status.', 'error');
    }
  };

  const handleAssignStaff = async (orderId: string, staffId: string) => {
    if (!staffId) return;
    try {
      const response = await adminAPI.assignDelivery(orderId, staffId);
      if (response.data.success) {
        setOrders(orders => orders.map(order => order._id === orderId ? response.data.data : order));
        showToast('Delivery person assigned successfully!');
      } else {
        showToast(response.data.message || 'Failed to assign delivery person.', 'error');
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to assign delivery person.', 'error');
    }
  };

  // Details modal handlers
  const openDetails = (order: Order) => {
    setDetailsOrder(order);
    setShowDetails(true);
  };
  const closeDetails = () => {
    setShowDetails(false);
    setDetailsOrder(null);
  };

  // Delete handlers
  const openDelete = (order: Order) => {
    setDeleteOrder(order);
    setShowDelete(true);
  };
  const closeDelete = () => {
    setShowDelete(false);
    setDeleteOrder(null);
  };
  const confirmDelete = async () => {
    if (!deleteOrder) return;
    setDeleting(true);
    try {
      const response = await adminAPI.deleteOrder(deleteOrder._id);
      if (response.data.success) {
        setOrders(prev => prev.filter(o => o._id !== deleteOrder._id));
        showToast('Order deleted successfully.');
        closeDelete();
      } else {
        showToast(response.data.message || 'Failed to delete order.', 'error');
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to delete order.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const statusSteps = [
    { key: 'Order Placed', label: 'Placed', icon: <FaClock /> },
    { key: 'Accepted', label: 'Accepted', icon: <FaCheckCircle /> },
    { key: 'Preparing', label: 'Preparing', icon: <FaUtensils /> },
    { key: 'Out for Delivery', label: 'Out for Delivery', icon: <FaTruck /> },
    { key: 'Delivered', label: 'Delivered', icon: <FaCheckCircle /> },
  ];

  const getRankedRidersForOrder = (order: Order) => {
    const orderZoneId = order.zoneId?._id || order.zoneId || order.restaurantId?.zoneId || null;
    return [...deliveryStaff].sort((a, b) => {
      const aZone = a.zoneId?._id || a.zoneId || null;
      const bZone = b.zoneId?._id || b.zoneId || null;
      const aSame = orderZoneId && aZone && String(aZone) === String(orderZoneId) ? 1 : 0;
      const bSame = orderZoneId && bZone && String(bZone) === String(orderZoneId) ? 1 : 0;
      if (aSame !== bSame) return bSame - aSame;
      const aOn = a.isOnline ? 1 : 0;
      const bOn = b.isOnline ? 1 : 0;
      return bOn - aOn;
    });
  };

  const filteredOrders = orders.filter(order => {
    const restName = (order.restaurant?.name || (order as any).restaurantId?.name || '').toLowerCase();
    const orderZoneId = order.zoneId?._id || order.zoneId || null;
    const matchesZone = zoneFilter === 'all' || (zoneFilter === 'unassigned' ? !orderZoneId : String(orderZoneId) === zoneFilter);
    return matchesZone && (
      (order.customerInfo?.name || '').toLowerCase().includes(search.toLowerCase()) ||
      restName.includes(search.toLowerCase()) ||
      (order.customerInfo?.phone || '').includes(search) ||
      (order.orderId || '').toLowerCase().includes(search.toLowerCase())
    );
  });
  const paginatedOrders = filteredOrders.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);

  return (
    <div className="p-8">
      <h2 className="text-3xl font-bold mb-4 text-gray-900">Order Management</h2>
      {loading ? <div>Loading orders...</div> : error ? <div className="text-red-500">{error}</div> : <>
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <div className="relative w-full md:w-1/3">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-orange-400" />
            <input
              className="border p-2 rounded-lg w-full pl-9 focus:ring-2 focus:ring-orange-400 focus:outline-none transition bg-white"
              placeholder="Search orders by customer, ID, or restaurant..."
              value={search}
              onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
            />
          </div>
          <select
            className="border p-2 rounded-lg bg-white text-sm focus:ring-2 focus:ring-orange-400 focus:outline-none"
            value={zoneFilter}
            onChange={e => { setZoneFilter(e.target.value); setCurrentPage(1); }}
          >
            <option value="all">All Zones</option>
            <option value="unassigned">Unassigned Zone</option>
            {zones.map(z => (
              <option key={z._id} value={z._id}>{z.name} ({z.code})</option>
            ))}
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white rounded-xl shadow">
            <thead>
              <tr className="bg-orange-50 text-left text-xs uppercase tracking-wider text-gray-600">
                <th className="py-3 px-4 border-b">Customer & Order</th>
                <th className="py-3 px-4 border-b">Restaurant / Zone</th>
                <th className="py-3 px-4 border-b">Status & Rider Dispatch</th>
                <th className="py-3 px-4 border-b">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedOrders.map((order, idx) => {
                const orderZone = order.zoneId && typeof order.zoneId === 'object' ? order.zoneId : null;
                const selectedRiderId = order.deliveryPersonId?._id || order.deliveryPersonId || '';
                const rankedRiders = getRankedRidersForOrder(order);
                return (
                  <tr key={order._id} className={idx % 2 === 0 ? 'bg-white' : 'bg-orange-50/40'}>
                    <td className="py-3 px-4 border-b">
                      <div className="font-semibold text-sm text-gray-900">{order.customerInfo.name || 'N/A'}</div>
                      <div className="text-xs text-gray-500 font-mono">#{order.orderId}</div>
                    </td>
                    <td className="py-3 px-4 border-b">
                      <div className="text-sm font-medium text-gray-800">{order.restaurant?.name || 'Gaon Mart'}</div>
                      {orderZone ? (
                        <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-100 text-orange-800 border border-orange-200">
                          {orderZone.name} ({orderZone.code})
                        </span>
                      ) : (
                        <span className="inline-block mt-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">
                          Unzoned
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 border-b">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${order.status === 'Order Placed' ? 'bg-yellow-100 text-yellow-700' :
                        order.status === 'Accepted' ? 'bg-blue-100 text-blue-700' :
                          order.status === 'Preparing' ? 'bg-orange-100 text-orange-700' :
                            order.status === 'Ready for Delivery' ? 'bg-indigo-100 text-indigo-700' :
                              order.status === 'Out for Delivery' || order.status === 'Arriving Soon' ? 'bg-purple-100 text-purple-700' :
                                order.status === 'Delivered' ? 'bg-emerald-100 text-emerald-700' :
                                  order.status === 'Cancelled' ? 'bg-red-100 text-red-700' :
                                    'bg-gray-100 text-gray-700'
                        }`}>{order.status}</span>
                      <div className="mt-2 flex items-center gap-2">
                        <FaTruck className="text-orange-400 shrink-0" />
                        <select
                          className="border p-1 rounded text-xs focus:ring-1 focus:ring-orange-400 max-w-[210px] bg-white"
                          value={selectedRiderId}
                          onChange={(e) => handleAssignStaff(order._id, e.target.value)}
                        >
                          <option value="">-- Assign Rider --</option>
                          {rankedRiders.map(staff => {
                            const sZone = staff.zoneId?._id || staff.zoneId || null;
                            const oZone = orderZone?._id || order.restaurantId?.zoneId || null;
                            const isSame = oZone && sZone && String(sZone) === String(oZone);
                            const tag = isSame ? (staff.isOnline ? '★ Same Zone • Online' : '★ Same Zone') : (staff.isOnline ? 'Online' : 'Other Zone');
                            return (
                              <option key={staff._id} value={staff._id}>
                                {staff.name} [{tag}]
                              </option>
                            );
                          })}
                        </select>
                      </div>
                    </td>
                    <td className="py-3 px-4 border-b">
                      <div className="flex flex-wrap gap-2">
                        <button className="bg-indigo-500 text-white px-2.5 py-1 rounded text-xs font-semibold transition hover:bg-indigo-600" onClick={() => openDetails(order)}>Details</button>
                        <select
                          className="border p-1 rounded text-xs bg-white"
                          value={order.status}
                          onChange={e => handleStatusChange(order._id, e.target.value)}
                        >
                          {ORDER_STATUSES.map(st => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                        {isAdmin && (
                          <button
                            className="bg-red-500 text-white px-2.5 py-1 rounded text-xs transition hover:bg-red-600 flex items-center gap-1"
                            onClick={() => openDelete(order)}
                            title="Delete order"
                          >
                            <FaTrash /> Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-4 mt-4">
            <button
              className="px-4 py-2 rounded bg-gray-200 disabled:opacity-50"
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              Previous
            </button>
            <span>Page {currentPage} of {totalPages}</span>
            <button
              className="px-4 py-2 rounded bg-gray-200 disabled:opacity-50"
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              Next
            </button>
          </div>
        )}
      </>}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      {/* Details Modal */}
      {showDetails && detailsOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-lg relative animate-fadeIn">
            <button className="absolute top-2 right-2 text-2xl" onClick={closeDetails}>&times;</button>
            <h3 className="text-2xl font-bold mb-4 flex items-center gap-2 text-orange-700"><FaInfoCircle /> Order Details</h3>
            <div className="mb-2 flex items-center gap-2"><FaUser className="text-orange-400" /><span className="font-semibold">Customer:</span> {detailsOrder.customerInfo.name || 'N/A'}</div>
            <div className="mb-2 flex items-center gap-2"><FaStore className="text-orange-400" /><span className="font-semibold">Restaurant:</span> {detailsOrder.restaurant?.name || 'N/A'}</div>
            <div className="mb-2"><span className="font-semibold">Contact:</span> {detailsOrder.customerInfo.phone || 'N/A'}</div>
            <div className="mb-2"><span className="font-semibold">Status:</span> {detailsOrder.status}</div>
            <div className="mb-2 flex items-center gap-2"><FaTruck className="text-orange-400" /><span className="font-semibold">Delivery Person:</span> {detailsOrder.deliveryPerson?.name || 'Unassigned'}</div>
            <div className="mb-4">
              <span className="font-semibold flex items-center gap-2"><FaListUl className="text-orange-400" /> Items:</span>
              <ul className="ml-4 mt-1">
                {(detailsOrder.items || []).map((item, idx) => (
                  <li key={idx}>{item.name} x{item.quantity} - ₹{item.price}</li>
                ))}
              </ul>
            </div>
            {/* Order Amount */}
            <div className="mb-4">
              <div className="font-semibold">Total Amount: ₹{detailsOrder.totalAmount}</div>
            </div>
          </div>
        </div>
      )}
      {/* Delete Confirmation Modal */}
      {showDelete && deleteOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md relative animate-fadeIn">
            <button className="absolute top-2 right-2 text-2xl" onClick={closeDelete}>&times;</button>
            <h3 className="text-2xl font-bold mb-4 flex items-center gap-2 text-red-700"><FaTrash /> Confirm Delete</h3>
            <p className="mb-4">Are you sure you want to delete order <strong>{deleteOrder.orderId}</strong> for <strong>{deleteOrder.customerInfo.name}</strong>?</p>
            <div className="flex gap-3">
              <button
                onClick={confirmDelete}
                disabled={deleting}
                className="flex-1 bg-red-500 text-white py-2 px-4 rounded-lg hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {deleting ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                ) : (
                  <FaTrash />
                )}
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
              <button
                onClick={closeDelete}
                className="flex-1 bg-gray-500 text-white py-2 px-4 rounded-lg hover:bg-gray-600 flex items-center justify-center gap-2"
              >
                <FaTimes />
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderManagement; 