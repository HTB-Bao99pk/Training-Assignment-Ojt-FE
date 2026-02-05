import React, { useEffect, useState } from "react";
import axios from "axios";
import { getToken } from "../../utils/auth"; // 1. Import hàm lấy token

const AdminProduct = () => {
  const [products, setProducts] = useState([]);
  const [searchName, setSearchName] = useState("");

  const [form, setForm] = useState({
    name: "",
    price: "",
    description: "",
    stockQuantity: "",
    category: null,
  });

  const [editingId, setEditingId] = useState(null);

  // 2. Lấy URL gốc từ biến môi trường (Azure)
  const BASE_URL = import.meta.env.VITE_API_URL || "https://training-assignment-ojt-be-production.up.railway.app/api/v1";
  // Ghép thành link API admin product
  const API_URL = `${BASE_URL}/admin/products`;

  // 3. Hàm tạo Header chứa Token
  const getAuthConfig = () => {
    const token = getToken();
    return {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    };
  };

  // ================= GET ALL =================
  const fetchProducts = async () => {
    try {
      // Gửi request kèm Token và dùng URL chuẩn
      const res = await axios.get(API_URL, getAuthConfig());
      setProducts(res.data.result || res.data || []);
    } catch (err) {
      console.error("Fetch products failed", err);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // ================= SEARCH =================
  const searchProduct = async () => {
    if (!searchName.trim()) {
      fetchProducts();
      return;
    }
    try {
      const res = await axios.get(
        `${API_URL}/search?name=${searchName}`,
        getAuthConfig()
      );
      setProducts(res.data.result || res.data || []);
    } catch (err) {
      console.error("Search failed", err);
    }
  };

  // ================= HANDLE FORM =================
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // ================= CREATE =================
  const handleCreate = async () => {
    try {
      await axios.post(API_URL, form, getAuthConfig());
      fetchProducts();
      resetForm();
      alert("Tạo sản phẩm thành công!");
    } catch (e) {
      console.error(e);
      alert("Lỗi khi tạo sản phẩm");
    }
  };

  // ================= UPDATE =================
  const handleUpdate = async () => {
    try {
      await axios.put(`${API_URL}/${editingId}`, form, getAuthConfig());
      fetchProducts();
      resetForm();
      alert("Cập nhật thành công!");
    } catch (e) {
      console.error(e);
      alert("Lỗi khi cập nhật");
    }
  };

  // ================= DELETE =================
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await axios.delete(`${API_URL}/${id}`, getAuthConfig());
      fetchProducts();
      alert("Xóa thành công!");
    } catch (e) {
      console.error(e);
      alert("Lỗi khi xóa");
    }
  };

  // ================= EDIT =================
  const handleEdit = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      price: product.price,
      description: product.description,
      stockQuantity: product.stockQuantity,
      category: product.category,
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({
      name: "",
      price: "",
      description: "",
      stockQuantity: "",
      category: null,
    });
  };

  // ================= UI (Giữ nguyên phần giao diện cũ của bạn) =================
  return (
    <div style={{ padding: 20 }}>
      <h2>Admin Product Management</h2>

      <input
        placeholder="Search by name"
        value={searchName}
        onChange={(e) => setSearchName(e.target.value)}
      />
      <button onClick={searchProduct}>Search</button>

      <hr />

      <h3>{editingId ? "Update Product" : "Create Product"}</h3>
      <input name="name" placeholder="Name" value={form.name} onChange={handleChange} />
      <input name="price" placeholder="Price" value={form.price} onChange={handleChange} />
      <input
        name="stockQuantity"
        placeholder="Stock"
        value={form.stockQuantity}
        onChange={handleChange}
      />
      <input
        name="description"
        placeholder="Description"
        value={form.description}
        onChange={handleChange}
      />

      {editingId ? (
        <button onClick={handleUpdate}>Update</button>
      ) : (
        <button onClick={handleCreate}>Create</button>
      )}
      <button onClick={resetForm}>Clear</button>

      <hr />

      <table border="1" cellPadding="8">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Price</th>
            <th>Stock</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {products.length > 0 ? (
            products.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.name}</td>
                <td>{p.price}</td>
                <td>{p.stockQuantity}</td>
                <td>
                  <button onClick={() => handleEdit(p)}>Edit</button>
                  <button onClick={() => handleDelete(p.id)}>Delete</button>
                </td>
              </tr>
            ))
          ) : (
             <tr><td colSpan="5">Chưa có sản phẩm nào</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default AdminProduct;