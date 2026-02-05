import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './CategoryManager.css';
import { getToken } from '../../utils/auth'; // 1. Nhớ import hàm lấy token

const CategoryManager = () => {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');

  const BASE_URL = import.meta.env.VITE_API_URL || "https://training-assignment-ojt-be-production.up.railway.app/api/v1";
  const API_URL = `${BASE_URL}/admin/categories`;

  const getAuthConfig = () => {
    const token = getToken();
    return {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    };
  };

  const fetchCategories = async () => {
    try {
      const res = await axios.get(API_URL, getAuthConfig());    
      setCategories(res.data.result || res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!name.trim()) return alert('Vui lòng nhập tên danh mục');

    try {
      // 5. Gửi kèm Token khi Thêm mới (POST)
      await axios.post(API_URL, { name }, getAuthConfig());
      setName('');
      fetchCategories();
      alert("Thêm thành công!");
    } catch (err) {
      console.error(err);
      alert('Không thể thêm danh mục (Kiểm tra quyền Admin)');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn chắc chắn muốn xóa?')) return;
    try {
      // 6. Gửi kèm Token khi Xóa (DELETE)
      await axios.delete(`${API_URL}/${id}`, getAuthConfig());
      fetchCategories();
      alert("Xóa thành công!");
    } catch (err) {
      console.error(err);
      alert('Xóa thất bại');
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-content">

        <h2 className="admin-title">Quản lý Danh mục</h2>

        <form className="category-form" onSubmit={handleAddCategory}>
          <input
            type="text"
            className="category-input"
            placeholder="Nhập tên danh mục mới..."
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button type="submit" className="btn-primary">
            Thêm Danh Mục
          </button>
        </form>

        <div className="table-wrapper">
          <table className="category-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Tên Danh Mục</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {categories.length > 0 ? (
                categories.map((cat) => (
                  <tr key={cat.id}>
                    <td>{cat.id}</td>
                    <td>{cat.name}</td>
                    <td>
                      <button
                        className="btn-danger"
                        onClick={() => handleDelete(cat.id)}
                      >
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3" className="empty-text">
                    Chưa có dữ liệu
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
};

export default CategoryManager;