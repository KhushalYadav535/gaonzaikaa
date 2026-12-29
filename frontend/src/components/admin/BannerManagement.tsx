import React, { useEffect, useState, useRef } from 'react';
import { adminAPI } from '../../services/api';
import { FaImage, FaPlus, FaEdit, FaTrash, FaTimes, FaLink } from 'react-icons/fa';

interface Banner {
  _id: string;
  title: string;
  imageUrl: string;
  platform: 'food' | 'grocery';
  linkTo: 'none' | 'restaurant' | 'grocery_category' | 'grocery_item';
  linkId: string | null;
  isActive: boolean;
  sortOrder: number;
}

const BannerManagement: React.FC = () => {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedBannerId, setSelectedBannerId] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    platform: 'food',
    linkTo: 'none',
    linkId: '',
    isActive: true,
    sortOrder: 0
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getBanners();
      if (res.data.success) {
        setBanners(res.data.data);
      }
    } catch (err) {
      showToast('Failed to fetch banners', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleOpenModal = (banner?: Banner) => {
    if (banner) {
      setEditMode(true);
      setSelectedBannerId(banner._id);
      setFormData({
        title: banner.title,
        platform: banner.platform,
        linkTo: banner.linkTo,
        linkId: banner.linkId || '',
        isActive: banner.isActive,
        sortOrder: banner.sortOrder || 0
      });
    } else {
      setEditMode(false);
      setSelectedBannerId(null);
      setFormData({
        title: '',
        platform: 'food',
        linkTo: 'none',
        linkId: '',
        isActive: true,
        sortOrder: 0
      });
    }
    setImageFile(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setImageFile(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const formPayload = new FormData();
      formPayload.append('title', formData.title);
      formPayload.append('platform', formData.platform);
      formPayload.append('linkTo', formData.linkTo);
      formPayload.append('linkId', formData.linkId);
      formPayload.append('isActive', formData.isActive.toString());
      formPayload.append('sortOrder', formData.sortOrder.toString());
      if (imageFile) {
        formPayload.append('image', imageFile);
      } else if (!editMode) {
        showToast('Image is required for new banners', 'error');
        return;
      }

      if (editMode && selectedBannerId) {
        const res = await adminAPI.updateBanner(selectedBannerId, formPayload);
        if (res.data.success) {
          showToast('Banner updated successfully');
          fetchBanners();
          handleCloseModal();
        }
      } else {
        const res = await adminAPI.createBanner(formPayload);
        if (res.data.success) {
          showToast('Banner created successfully');
          fetchBanners();
          handleCloseModal();
        }
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to save banner', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this banner?')) {
      try {
        const res = await adminAPI.deleteBanner(id);
        if (res.data.success) {
          showToast('Banner deleted successfully');
          fetchBanners();
        }
      } catch (err) {
        showToast('Failed to delete banner', 'error');
      }
    }
  };

  const handleToggleStatus = async (banner: Banner) => {
    try {
      const res = await adminAPI.updateBanner(banner._id, { isActive: !banner.isActive });
      if (res.data.success) {
        showToast(`Banner ${!banner.isActive ? 'activated' : 'deactivated'} successfully`);
        setBanners(banners.map(b => b._id === banner._id ? { ...b, isActive: !banner.isActive } : b));
      }
    } catch (err) {
      showToast('Failed to update status', 'error');
    }
  };

  return (
    <div className="p-8">
      {toast && (
        <div className={`fixed top-4 right-4 px-6 py-3 rounded-lg shadow-lg z-50 animate-fade-in ${toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'} text-white`}>
          {toast.message}
        </div>
      )}
      
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
            <FaImage className="text-blue-500" /> App Banners
          </h2>
          <p className="text-gray-500 mt-1">Manage dynamic promotional banners for Food and Gaon Mart.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-xl shadow-md transition-colors flex items-center gap-2 font-semibold"
        >
          <FaPlus /> Add Banner
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full py-12 text-center text-gray-500">Loading banners...</div>
        ) : banners.length === 0 ? (
          <div className="col-span-full py-12 text-center text-gray-500 bg-white rounded-xl shadow-sm border border-dashed border-gray-300">
            No banners found. Click "Add Banner" to create one.
          </div>
        ) : (
          banners.map(banner => (
            <div key={banner._id} className="bg-white rounded-xl shadow-md overflow-hidden flex flex-col group transition-all hover:shadow-lg">
              <div className="h-40 bg-gray-200 relative overflow-hidden">
                {banner.imageUrl ? (
                  <img src={banner.imageUrl} alt={banner.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                ) : (
                  <div className="flex items-center justify-center w-full h-full text-gray-400">No Image</div>
                )}
                <div className="absolute top-2 right-2 flex gap-2">
                  <span className={`px-2 py-1 text-xs font-bold rounded-md shadow-sm ${banner.platform === 'food' ? 'bg-orange-500' : 'bg-green-600'} text-white`}>
                    {banner.platform.toUpperCase()}
                  </span>
                  <span className={`px-2 py-1 text-xs font-bold rounded-md shadow-sm ${banner.isActive ? 'bg-green-500 text-white' : 'bg-gray-500 text-white'}`}>
                    {banner.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="absolute top-2 left-2">
                  <span className="px-2 py-1 text-xs font-bold rounded-md shadow-sm bg-black bg-opacity-60 text-white backdrop-blur-sm">
                    Order: {banner.sortOrder}
                  </span>
                </div>
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <h3 className="text-lg font-bold text-gray-800 line-clamp-1 mb-1">{banner.title}</h3>
                {banner.linkTo !== 'none' ? (
                  <p className="text-sm text-blue-500 flex items-center gap-1 mb-4 line-clamp-1">
                    <FaLink className="text-xs" /> {banner.linkTo} ({banner.linkId})
                  </p>
                ) : (
                  <p className="text-sm text-gray-400 mb-4 italic">No link</p>
                )}
                
                <div className="mt-auto flex justify-between items-center pt-4 border-t border-gray-100">
                  <button 
                    onClick={() => handleToggleStatus(banner)}
                    className={`text-sm px-3 py-1.5 rounded-lg font-medium transition-colors ${banner.isActive ? 'text-gray-600 hover:bg-gray-100' : 'text-green-600 bg-green-50 hover:bg-green-100'}`}
                  >
                    {banner.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleOpenModal(banner)}
                      className="text-blue-500 hover:bg-blue-50 p-2 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <FaEdit />
                    </button>
                    <button 
                      onClick={() => handleDelete(banner._id)}
                      className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full overflow-hidden animate-fadeIn">
            <div className="bg-blue-500 px-6 py-4 flex justify-between items-center">
              <h3 className="text-lg font-bold text-white">
                {editMode ? 'Edit Banner' : 'Create New Banner'}
              </h3>
              <button onClick={handleCloseModal} className="text-white hover:text-blue-100 transition-colors">
                <FaTimes className="text-xl" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Banner Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="e.g. Diwali Special Offer"
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Banner Image {editMode ? '(Leave empty to keep existing)' : '*'}</label>
                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={e => e.target.files && setImageFile(e.target.files[0])}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Platform</label>
                  <select
                    value={formData.platform}
                    onChange={e => setFormData({...formData, platform: e.target.value as any})}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="food">Food</option>
                    <option value="grocery">Gaon Mart</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Link To</label>
                  <select
                    value={formData.linkTo}
                    onChange={e => setFormData({...formData, linkTo: e.target.value as any})}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="none">None</option>
                    <option value="restaurant">Restaurant</option>
                    <option value="grocery_category">Grocery Category</option>
                    <option value="grocery_item">Grocery Item</option>
                  </select>
                </div>
              </div>

              {formData.linkTo !== 'none' && (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Link ID (Restaurant / Category / Item ID)</label>
                  <input
                    type="text"
                    value={formData.linkId}
                    onChange={e => setFormData({...formData, linkId: e.target.value})}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Enter MongoDB Object ID"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Display Order</label>
                  <input
                    type="number"
                    value={formData.sortOrder}
                    onChange={e => setFormData({...formData, sortOrder: Number(e.target.value)})}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div className="flex items-center mt-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={e => setFormData({...formData, isActive: e.target.checked})}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm font-medium text-gray-700">Is Active</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors font-medium"
                >
                  {editMode ? 'Update Banner' : 'Create Banner'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BannerManagement;
