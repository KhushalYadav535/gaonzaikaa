import React, { useState, useEffect } from 'react';
import { FaPlus, FaEdit, FaTrash, FaCheck } from 'react-icons/fa';
import { adminAPI } from '../../services/api';
import Toast from './Toast';

interface GroceryCategory {
  _id: string;
  name: string;
  description?: string;
  image?: string;
  sortOrder?: number;
  isActive?: boolean;
}

const GaonMartCategoryManagement: React.FC = () => {
  const [categories, setCategories] = useState<GroceryCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', description: '', image: '', sortOrder: 0, isActive: true });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type?: 'success' | 'error' } | null>(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await adminAPI.getGroceryCategories();
      if (response.data?.success) {
        setCategories(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const submitData = new FormData();
    submitData.append('name', formData.name);
    submitData.append('description', formData.description);
    submitData.append('sortOrder', formData.sortOrder.toString());
    submitData.append('isActive', formData.isActive.toString());
    if (imageFile) {
      submitData.append('image', imageFile);
    } else if (formData.image) {
      submitData.append('image', formData.image);
    }

    try {
      const response = editingId
        ? await adminAPI.updateGroceryCategory(editingId, submitData)
        : await adminAPI.createGroceryCategory(submitData);
      if (response.data?.success) {
        setIsModalOpen(false);
        setEditingId(null);
        setFormData({ name: '', description: '', image: '', sortOrder: 0, isActive: true });
        setImageFile(null);
        setToast({ message: editingId ? 'Category updated' : 'Category created', type: 'success' });
        fetchCategories();
      } else {
        setToast({ message: response.data?.message || 'Error saving category', type: 'error' });
      }
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      console.error('Error saving category:', error);
      setToast({ message: err.response?.data?.message || 'Error saving category', type: 'error' });
    }
  };

  const handleEdit = (category: GroceryCategory) => {
    setFormData({
      name: category.name || '',
      description: category.description || '',
      image: category.image || '',
      sortOrder: category.sortOrder || 0,
      isActive: category.isActive ?? true
    });
    setImageFile(null);
    setEditingId(category._id);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;
    try {
      const response = await adminAPI.deleteGroceryCategory(id);
      if (response.data?.success) {
        setToast({ message: 'Category deleted', type: 'success' });
        fetchCategories();
      } else {
        setToast({ message: response.data?.message || 'Error deleting category', type: 'error' });
      }
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      console.error('Error deleting category:', error);
      setToast({ message: err.response?.data?.message || 'Error deleting category', type: 'error' });
    }
  };

  return (
    <div className="p-4 md:p-7 bg-[#F6F7F9] min-h-screen">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Gaon Mart Categories</h1>
        <button 
          onClick={() => {
            setEditingId(null);
            setFormData({ name: '', description: '', image: '', sortOrder: 0, isActive: true });
            setImageFile(null);
            setIsModalOpen(true);
          }}
          className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center gap-2"
        >
          <FaPlus /> Add Category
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
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sort Order</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {categories.map((cat) => (
                <tr key={cat._id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {cat.image ? (
                      <img src={cat.image} alt={cat.name} className="h-10 w-10 rounded-full object-cover" />
                    ) : (
                      <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500">No Img</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{cat.name}</div>
                    <div className="text-sm text-gray-500">{cat.description}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{cat.sortOrder}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${cat.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {cat.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button onClick={() => handleEdit(cat)} className="text-indigo-600 hover:text-indigo-900 mr-4"><FaEdit /></button>
                    <button onClick={() => handleDelete(cat._id)} className="text-red-600 hover:text-red-900"><FaTrash /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">{editingId ? 'Edit Category' : 'Add Category'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">Name</label>
                <input 
                  type="text" 
                  className="w-full border p-2 rounded" 
                  value={formData.name} 
                  onChange={e => setFormData({...formData, name: e.target.value})} 
                  required 
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">Description</label>
                <input 
                  type="text" 
                  className="w-full border p-2 rounded" 
                  value={formData.description} 
                  onChange={e => setFormData({...formData, description: e.target.value})} 
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">Category Image</label>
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
                <label className="block text-gray-700 text-sm font-bold mb-2">Sort Order</label>
                <input 
                  type="number" 
                  className="w-full border p-2 rounded" 
                  value={formData.sortOrder} 
                  onChange={e => setFormData({...formData, sortOrder: Number.parseInt(e.target.value, 10) || 0})} 
                />
              </div>
              <div className="mb-4 flex items-center">
                <input 
                  type="checkbox" 
                  id="isActive" 
                  className="mr-2" 
                  checked={formData.isActive} 
                  onChange={e => setFormData({...formData, isActive: e.target.checked})} 
                />
                <label htmlFor="isActive" className="text-gray-700 text-sm font-bold">Active</label>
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

export default GaonMartCategoryManagement;
