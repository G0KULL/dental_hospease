import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";

export default function AddOpticals() {
  const navigate = useNavigate();
  const location = useLocation();
  const editingItem = location.state?.medicine;
  const API_BASE = import.meta.env.VITE_API_BASE;

  const viewOnly = location.state?.viewOnly || false;
  const categories = ["Lenses", "Frames"];

  const [suppliers, setSuppliers] = useState([]);
  const [brands, setBrands] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    brand: "",
    tax: "",
    supplier_id: "",
    hsn: "",
    remarks: "",
  });

  const [newBrand, setNewBrand] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchSuppliers();
    fetchBrands();
    if (editingItem) {
      setFormData({
        name: editingItem.name,
        category: editingItem.category,
        brand: editingItem.brand,
        tax: editingItem.tax || "",
        supplier_id: editingItem.supplier_id || "",
        hsn: editingItem.hsn || "",
        remarks: editingItem.remarks || "",
      });
    }
  }, []);

  const fetchSuppliers = async () => {
    const res = await axios.get(`${API_BASE}/suppliers`);
    setSuppliers(res.data);
  };

  const fetchBrands = async () => {
    const res = await axios.get(`${API_BASE}/opticals`);
    const uniqueBrands = [...new Set(res.data.map((item) => item.brand))];
    setBrands(uniqueBrands);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: null });
    }
  };

  const handleAddBrand = () => {
    if (!newBrand.trim())
      return Swal.fire("Warning", "Brand name cannot be empty.", "warning");
    if (!brands.includes(newBrand)) {
      setBrands([...brands, newBrand]);
      setFormData({ ...formData, brand: newBrand });
    }
    setNewBrand("");
    setShowModal(false);
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Item name is required";
    if (!formData.category) newErrors.category = "Category is required";
    if (!formData.brand) newErrors.brand = "Brand is required";
    if (!formData.supplier_id) newErrors.supplier_id = "Supplier is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) {
      return Swal.fire(
        "Warning",
        "Please fill all required fields!",
        "warning",
      );
    }

    try {
      if (editingItem) {
        await axios.put(`${API_BASE}/opticals/${editingItem.id}`, formData);
        Swal.fire("Success", "Item updated!", "success");
      } else {
        await axios.post(`${API_BASE}/opticals`, formData);
        Swal.fire("Success", "Item saved!", "success");
      }
      navigate("/OpticalPage");
    } catch (error) {
      Swal.fire(
        "Error",
        error.response?.data?.detail || "Error saving item",
        "error",
      );
    }
  };

  return (
    <div className="max-w-8xl mx-auto p-8 mt-10">
      <h2 className="text-4xl font-semibold mb-8 text-gray-800">
        {viewOnly
          ? "View Optical Item"
          : editingItem
            ? "Edit Optical Item"
            : "Add New Optical Item"}
      </h2>

      <div className="bg-[#F7DACD] p-4 sm:p-8 rounded-xl shadow-inner grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
        <div>
          <p>Item Name*</p>
          <input
            name="name"
            value={formData.name}
            onChange={handleChange}
            readOnly={viewOnly}
            className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none ${
              errors.name
                ? "border-red-500 ring-1 ring-red-500"
                : "border-gray-300"
            }`}
          />
          {errors.name && (
            <p className="text-red-500 text-sm mt-1">{errors.name}</p>
          )}
        </div>

        <div>
          <p>Category*</p>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            disabled={viewOnly}
            className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none ${
              errors.category
                ? "border-red-500 ring-1 ring-red-500"
                : "border-gray-300"
            }`}
          >
            <option value="">Select Category</option>
            {categories.map((cat, i) => (
              <option key={i} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="text-red-500 text-sm mt-1">{errors.category}</p>
          )}
        </div>

        <div>
          <p>Supplier*</p>
          <select
            name="supplier_id"
            value={formData.supplier_id}
            onChange={handleChange}
            disabled={viewOnly}
            className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none ${
              errors.supplier_id
                ? "border-red-500 ring-1 ring-red-500"
                : "border-gray-300"
            }`}
          >
            <option value="">Select Supplier</option>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.companyname}
              </option>
            ))}
          </select>
          {errors.supplier_id && (
            <p className="text-red-500 text-sm mt-1">{errors.supplier_id}</p>
          )}
        </div>

        <div>
          <p>Brand*</p>
          <div className="flex gap-2">
            <select
              name="brand"
              value={formData.brand}
              onChange={handleChange}
              disabled={viewOnly}
              className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none ${
                errors.brand
                  ? "border-red-500 ring-1 ring-red-500"
                  : "border-gray-300"
              }`}
            >
              <option value="">Select Brand</option>
              {brands.map((b, i) => (
                <option key={i} value={b}>
                  {b}
                </option>
              ))}
            </select>
            {!viewOnly && (
              <button
                onClick={() => setShowModal(true)}
                className="bg-white text-black px-4 py-2 rounded text-xl font-bold"
              >
                +
              </button>
            )}
          </div>
          {errors.brand && (
            <p className="text-red-500 text-sm mt-1">{errors.brand}</p>
          )}
        </div>

        <div>
          <p>Tax</p>
          <input
            name="tax"
            value={formData.tax}
            onChange={handleChange}
            readOnly={viewOnly}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
          />
        </div>

        <div>
          <p>HSN Code</p>
          <input
            name="hsn"
            value={formData.hsn}
            onChange={handleChange}
            readOnly={viewOnly}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
          />
        </div>

        <div className="md:col-span-2">
          <p>Remarks</p>
          <input
            name="remarks"
            value={formData.remarks}
            onChange={handleChange}
            readOnly={viewOnly}
            className="w-full h-24 p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
          />
        </div>
      </div>

      <div className="flex gap-4 mt-6">
        {!viewOnly && (
          <button
            className="px-8 py-2.5 bg-[#7E4363] text-white rounded-lg transition hover:bg-[#6a3553] shadow-md font-semibold"
            onClick={handleSave}
          >
            {editingItem ? "UPDATE" : "SUBMIT"}
          </button>
        )}

        <button
          className="px-8 py-2.5 bg-[#7E4363] text-white rounded-lg transition hover:bg-[#6a3553] shadow-md font-semibold"
          onClick={() => navigate("/OpticalPage")}
        >
          CANCEL
        </button>
      </div>

      {showModal && (
        <div className="fixed inset-0 flex justify-center items-center bg-black bg-opacity-50 z-50">
          <div className="bg-[#F7DACD] w-96 p-6 rounded-xl shadow-lg relative">
            <h3 className="text-xl font-bold mb-4 text-black-700">
              Brand Master
            </h3>

            <div className="mb-3">
              <p>Brand Name</p>
              <input
                value={newBrand}
                onChange={(e) => setNewBrand(e.target.value)}
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none bg-white"
              />
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                className="px-6 py-2 bg-[#7E4363] text-white rounded-lg font-semibold hover:bg-[#6a3553]"
                onClick={handleAddBrand}
              >
                ADD
              </button>
              <button
                className="px-6 py-2 bg-[#7E4363] text-white rounded-lg font-semibold hover:bg-[#6a3553]"
                onClick={() => setShowModal(false)}
              >
                CLOSE
              </button>
            </div>

            <div className="mt-6">
              <h4 className="font-semibold mb-2">Existing Brands</h4>
              <div className="max-h-40 overflow-y-auto border rounded">
                <table className="w-full text-left">
                  <thead className="bg-gray-200">
                    <tr>
                      <th className="p-2 border">S.No</th>
                      <th className="p-2 border">Brand</th>
                    </tr>
                  </thead>
                  <tbody>
                    {brands.map((b, i) => (
                      <tr key={i}>
                        <td className="p-2 border">{i + 1}</td>
                        <td className="p-2 border">{b}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
