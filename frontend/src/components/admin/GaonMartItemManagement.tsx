import React, { useState, useEffect } from 'react';
import { FaPlus, FaEdit, FaTrash, FaCheck } from 'react-icons/fa';
import { adminAPI } from '../../services/api';
import Toast from './Toast';

interface GroceryCategoryRef {
  _id: string;
  name: string;
}

interface GroceryItem {
  _id: string;
  name: string;
  description?: string;
  image?: string;
  price: number;
  discountPrice?: number;
  stock: number;
  unit: string;
  category?: GroceryCategoryRef | string;
  isActive?: boolean;
  isBestSeller?: boolean;
  dealEndTime?: string;
  maxQuantityPerUser?: number;
}

const emptyItemForm = {
  name: '',
  description: '',
  image: '',
  price: 0,
  discountPrice: 0,
  stock: 0,
  unit: 'piece',
  category: '',
  isActive: true,
  isBestSeller: false,
  dealEndTime: '',
  maxQuantityPerUser: 0,
};

const GaonMartItemManagement: React.FC = () => {
  const [items, setItems] = useState<GroceryItem[]>([]);
  const [categories, setCategories] = useState<GroceryCategoryRef[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState(emptyItemForm);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type?: 'success' | 'error' } | null>(null);

  useEffect(() => {
    fetchItems();
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await adminAPI.getGroceryCategories();
      if (response.data?.success) setCategories(response.data.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchItems = async () => {
    try {
      const response = await adminAPI.getGroceryItems();
      if (response.data?.success) setItems(response.data.data);
    } catch (error) {
      console.error('Error fetching items:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const submitData = new FormData();
    submitData.append('name', formData.name);
    submitData.append('description', formData.description);
    submitData.append('price', formData.price.toString());
    submitData.append('discountPrice', formData.discountPrice > 0 ? formData.discountPrice.toString() : '');
    submitData.append('stock', formData.stock.toString());
    submitData.append('unit', formData.unit);
    submitData.append('category', formData.category);
    submitData.append('isActive', formData.isActive.toString());
    submitData.append('isBestSeller', formData.isBestSeller.toString());
    submitData.append('dealEndTime', formData.dealEndTime);
    submitData.append('maxQuantityPerUser', formData.maxQuantityPerUser.toString());
    if (imageFile) {
      submitData.append('image', imageFile);
    } else if (formData.image) {
      submitData.append('image', formData.image);
    }

    try {
      const response = editingId
        ? await adminAPI.updateGroceryItem(editingId, submitData)
        : await adminAPI.createGroceryItem(submitData);
      if (response.data?.success) {
        setIsModalOpen(false);
        setEditingId(null);
        setFormData(emptyItemForm);
        setImageFile(null);
        setToast({ message: editingId ? 'Item updated' : 'Item added to Gaon Mart', type: 'success' });
        fetchItems();
      } else {
        setToast({ message: response.data?.message || 'Error saving item', type: 'error' });
      }
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      console.error('Error saving item:', error);
      setToast({ message: err.response?.data?.message || 'Error saving item', type: 'error' });
    }
  };

  const handleEdit = (item: GroceryItem) => {
    setFormData({
      name: item.name,
      description: item.description || '',
      image: item.image || '',
      price: item.price,
      discountPrice: item.discountPrice || 0,
      stock: item.stock,
      unit: item.unit || 'piece',
      category: typeof item.category === 'object' ? item.category?._id || '' : item.category || '',
      isActive: item.isActive ?? true,
      isBestSeller: item.isBestSeller ?? false,
      dealEndTime: item.dealEndTime ? new Date(item.dealEndTime).toISOString().slice(0, 16) : '',
      maxQuantityPerUser: item.maxQuantityPerUser || 0
    });
    setImageFile(null);
    setEditingId(item._id);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    try {
      const response = await adminAPI.deleteGroceryItem(id);
      if (response.data?.success) {
        setToast({ message: 'Item deleted', type: 'success' });
        fetchItems();
      } else {
        setToast({ message: response.data?.message || 'Error deleting item', type: 'error' });
      }
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      console.error('Error deleting item:', error);
      setToast({ message: err.response?.data?.message || 'Error deleting item', type: 'error' });
    }
  };

  return (
    <div className="p-4 md:p-7 bg-[#F6F7F9] min-h-screen">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Gaon Mart Items</h1>
        <button 
          onClick={() => {
            setEditingId(null);
            setFormData({ ...emptyItemForm, category: categories[0]?._id || '' });
            setImageFile(null);
            setIsModalOpen(true);
          }}
          className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center gap-2"
        >
          <FaPlus /> Add Item
        </button>
      </div>

      {loading ? (
        <div>Loading...</div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Image</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price/Stock</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {items.map((item) => (
                <tr key={item._id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="h-10 w-10 rounded-lg object-cover" />
                    ) : (
                      <div className="h-10 w-10 rounded-lg bg-gray-200 flex items-center justify-center text-gray-500 text-xs">No Img</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{item.name}</div>
                    <div className="text-sm text-gray-500">Unit: {item.unit}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{typeof item.category === 'object' ? item.category?.name || 'N/A' : item.category || 'N/A'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ₹{item.price}
                    {item.discountPrice && item.discountPrice < item.price ? (
                      <span className="ml-1 text-xs text-green-600 font-semibold">(Offer: ₹{item.discountPrice})</span>
                    ) : null}
                    <br/> <span className="text-xs text-gray-500">Stock: {item.stock}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${item.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {item.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button onClick={() => handleEdit(item)} className="text-indigo-600 hover:text-indigo-900 mr-4"><FaEdit /></button>
                    <button onClick={() => handleDelete(item._id)} className="text-red-600 hover:text-red-900"><FaTrash /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">{editingId ? 'Edit Item' : 'Add Item'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">Name</label>
                <input type="text" className="w-full border p-2 rounded" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">Description</label>
                <textarea className="w-full border p-2 rounded" rows={2} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">Item Image</label>
                <input 
                  type="file" 
                  accept="image/*"
                  className="w-full border p-2 rounded" 
                  onChange={e => {
                    if (e.target.files && e.target.files.length > 0) {
                      setImageFile(e.target.files[0]);
                    }
                  }} 
                />
                {formData.image && !imageFile && (
                  <div className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                    <img src={formData.image} alt="Current" className="h-10 w-10 rounded object-cover" />
                    <span>Current Image</span>
                  </div>
                )}
                {imageFile && (
                  <div className="mt-2 text-sm text-green-600 flex items-center gap-2">
                    <FaCheck /> <span>{imageFile.name} selected</span>
                  </div>
                )}
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">Category</label>
                <select className="w-full border p-2 rounded" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} required>
                  <option value="">Select Category</option>
                  {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-gray-700 text-sm font-bold mb-2">Price (₹)</label>
                  <input type="number" min="0" className="w-full border p-2 rounded" value={formData.price} onChange={e => setFormData({...formData, price: Number(e.target.value)})} required />
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-bold mb-2">Discount Price (₹)</label>
                  <input type="number" min="0" className="w-full border p-2 rounded" placeholder="0 for none" value={formData.discountPrice} onChange={e => setFormData({...formData, discountPrice: Number(e.target.value)})} />
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-bold mb-2">Stock</label>
                  <input type="number" min="0" className="w-full border p-2 rounded" value={formData.stock} onChange={e => setFormData({...formData, stock: Number(e.target.value)})} required />
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-bold mb-2">Unit</label>
                  <input type="text" className="w-full border p-2 rounded" placeholder="piece, kg, g, L, pack" value={formData.unit} onChange={e => setFormData({...formData, unit: e.target.value})} required />
                </div>
              </div>
              <div className="mb-4 flex items-center">
                <input type="checkbox" id="isActive" className="mr-2" checked={formData.isActive} onChange={e => setFormData({...formData, isActive: e.target.checked})} />
                <label htmlFor="isActive" className="text-gray-700 text-sm font-bold mr-6">Active</label>
                
                <input type="checkbox" id="isBestSeller" className="mr-2" checked={formData.isBestSeller} onChange={e => setFormData({...formData, isBestSeller: e.target.checked})} />
                <label htmlFor="isBestSeller" className="text-gray-700 text-sm font-bold text-orange-600">Best Seller 🔥</label>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-gray-700 text-sm font-bold mb-2 text-red-500">Deal End Time</label>
                  <input type="datetime-local" className="w-full border p-2 rounded focus:ring focus:ring-red-200" value={formData.dealEndTime} onChange={e => setFormData({...formData, dealEndTime: e.target.value})} />
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-bold mb-2">Max Qty / User</label>
                  <input type="number" min="0" className="w-full border p-2 rounded" placeholder="0 for no limit" value={formData.maxQuantityPerUser} onChange={e => setFormData({...formData, maxQuantityPerUser: Number(e.target.value)})} />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600 bg-gray-200 rounded">Cancel</button>
                <button type="submit" className="px-4 py-2 text-white bg-orange-500 rounded hover:bg-orange-600">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GaonMartItemManagement;
