import React, { useState, useEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import Swal from "sweetalert2";

const AddCompany = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const API_BASE = import.meta.env.VITE_API_BASE;

  const existingCompany = location.state?.company || null;
  const viewOnly = location.state?.viewOnly || false;

  const getFullUrl = (path) => {
    if (!path) return null;
    if (typeof path !== "string") return null;
    if (path.startsWith("http") || path.startsWith("data:")) return path;
    // Ensure there is exactly one slash between API_BASE and path
    const base = API_BASE.endsWith("/") ? API_BASE.slice(0, -1) : API_BASE;
    const cleanPath = path.startsWith("/") ? path.slice(1) : path;
    return `${base}/${cleanPath}`;
  };

  const [formData, setFormData] = useState({
    name: existingCompany?.name || "",
    address: existingCompany?.address || "",
    logo: existingCompany?.logo || null,
    website: existingCompany?.website || "",
    email: existingCompany?.email || "",
    phone: existingCompany?.phone || "",
    abbreviation: existingCompany?.abbreviation || "",
    admin: existingCompany?.admin || "",
    status: existingCompany?.status || "ACTIVE",
    gstnumber: existingCompany?.gstnumber || "",
  });

  const [logoPreview, setLogoPreview] = useState(
    getFullUrl(existingCompany?.logo),
  );
  const [errors, setErrors] = useState({});
  const [users, setUsers] = useState([]);

  const isEdit = !!existingCompany && !viewOnly;

  const { id } = useParams();
  useEffect(() => {
    if (id) {
      fetch(`${API_BASE}/companies/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      })
        .then((res) => res.json())
        .then((data) => {
          setFormData(data);
          if (data.logo) {
            setLogoPreview(getFullUrl(data.logo));
          }
        });
    }
  }, [id]);

  useEffect(() => {
    if (existingCompany) {
      setFormData(existingCompany);
      if (existingCompany.logo) {
        setLogoPreview(getFullUrl(existingCompany.logo));
      }
    }
  }, [existingCompany]);

  // Fetch users for admin dropdown
  useEffect(() => {
    const token = localStorage.getItem("token");
    fetch(`${API_BASE}/users/`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          // Filter for admins or superadmins if needed, for now just show all
          setUsers(data);
        }
      })
      .catch((err) => console.error("Error fetching users:", err));
  }, [API_BASE]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "abbreviation") {
      const cleanValue = value.replace(/[^a-zA-Z0-9]/g, "");
      setFormData((prev) => ({ ...prev, abbreviation: cleanValue }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Handle logo upload
  const handleLogoChange = (e) => {
    if (viewOnly) return;
    const file = e.target.files[0];
    if (file) {
      setFormData((prev) => ({ ...prev, logo: file }));
      const reader = new FileReader();
      reader.onloadend = () => setLogoPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  // Toggle active/inactive
  const handleToggle = () => {
    if (viewOnly) return;
    setFormData((prev) => ({
      ...prev,
      status: prev.status === "ACTIVE" ? "INACTIVE" : "ACTIVE",
    }));
  };

  // Validation
  const validateForm = () => {
    const newErrors = {};

    if (!formData.phone) {
      newErrors.phone = "Phone number is required";
    } else if (
      !/^\+?\d{0,4}?[-\s()]?\d{6,15}$/.test(formData.phone.replace(/\s+/g, ""))
    ) {
      newErrors.phone =
        "Enter a valid phone number (with optional +country code, spaces, or dashes)";
    }

    if (!formData.address) newErrors.address = "Address is required";

    if (!formData.name) newErrors.name = "Company name is required";

    if (formData.email) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        newErrors.email = "Invalid email address";
      }
    }

    if (!formData.abbreviation)
      newErrors.abbreviation = "Abbreviation is required";

    if (formData.website) {
      try {
        new URL(formData.website);
      } catch {
        newErrors.website = "Invalid website URL";
      }
    }

    return newErrors;
  };

  // Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (viewOnly) return;

    const validationErrors = validateForm();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      Swal.fire(
        "Validation Error",
        "Please fix validation errors before submitting!",
        "error",
      );
      return;
    }

    const token = localStorage.getItem("token");

    const uploadFile = async (file, category) => {
      if (!file) return null;
      if (typeof file === "string") return file;
      const fd = new FormData();
      fd.append("file", file);
      try {
        const res = await fetch(
          `${API_BASE}/patients/upload/?category=${category}`,
          {
            method: "POST",
            headers: {
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: fd,
          },
        );
        if (!res.ok) {
          console.error("File upload failed", res.statusText);
          return null;
        }
        const data = await res.json();
        return data.file_path;
      } catch (err) {
        console.error("File upload error", err);
        return null;
      }
    };

    let logoPath = formData.logo;

    if (formData.logo instanceof File) {
      logoPath = await uploadFile(formData.logo, "companies/logo");
    }

    const payload = {
      ...formData,
      logo: logoPath,
      email: formData.email ? formData.email : null,
      website: formData.website ? formData.website : null,
    };

    try {
      const url = existingCompany
        ? `${API_BASE}/companies/${existingCompany.id}`
        : `${API_BASE}/companies/`;
      const method = existingCompany ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        const errorMessage =
          errorData.detail && Array.isArray(errorData.detail)
            ? errorData.detail.map((err) => err.msg).join(", ")
            : errorData.detail || "Failed to submit";
        throw new Error(errorMessage);
      }

      await response.json();
      Swal.fire({
        icon: "success",
        title: "Success",
        text: existingCompany ? "✅Company updated!" : "Company created!",
      });
      navigate("/companies");
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Failed to submit form", "error");
    }
  };

  return (
    <div className="p-6 min-h-screen flex flex-col bg-gray-50">
      <h2 className="text-4xl font-semibold mb-8 text-gray-800">
        {viewOnly
          ? "View Company"
          : existingCompany
            ? "Edit Company"
            : "Add New Company"}
      </h2>

      <form
        onSubmit={handleSubmit}
        className="bg-[#F7DACD] p-4 sm:p-8 rounded-xl shadow-inner w-full max-w-8xl space-y-8"
      >
        <div className="flex flex-col md:flex-row gap-6">
          <div className="flex-1 space-y-4">
            {/* Company Name */}
            <div>
              <label className="block text-gray-600 mb-1">Company Name*</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                readOnly={viewOnly}
                className="w-2/3 border p-3 rounded-lg focus:ring-2 focus:ring-[#7E4363]"
              />
              {errors.name && (
                <p className="text-red-500 text-sm">{errors.name}</p>
              )}
            </div>

            {/* Abbreviation */}
            <div>
              <label className="block text-gray-600 mb-1">Abbreviation*</label>
              <input
                type="text"
                name="abbreviation"
                value={formData.abbreviation}
                onChange={handleChange}
                readOnly={viewOnly}
                className="w-2/3 border p-3 rounded-lg focus:ring-2 focus:ring-[#7E4363]"
              />
              {errors.abbreviation && (
                <p className="text-red-500 text-sm">{errors.abbreviation}</p>
              )}
            </div>
          </div>

          <div className="flex flex-col items-center justify-start md:pr-20">
            <label className="text-gray-600 mb-2">Company Logo</label>

            <div className="relative">
              <img
                src={logoPreview || "./company.jpeg"}
                alt="Logo"
                className="w-28 h-28 rounded-full object-cover border-4 border-[#7E4363] bg-[#7E4363]"
              />

              {!viewOnly && (
                <label className="absolute bottom-1 right-1 bg-[#7E4363] p-2 rounded-full cursor-pointer hover:bg-[#6a3553]">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoChange}
                    className="hidden"
                  />
                  ✏️
                </label>
              )}
            </div>
          </div>
        </div>

        {/* Row 2: Address | Phone + Email */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Address (2 columns) */}
          <div className="md:col-span-2">
            <label className="block text-gray-600 mb-1">Address*</label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleChange}
              readOnly={viewOnly}
              rows={5}
              className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-[#7E4363]"
            />
            {errors.address && (
              <p className="text-red-500 text-sm">{errors.address}</p>
            )}
          </div>

          {/* Phone + Email (stacked) */}
          <div className="flex flex-col gap-6">
            <div>
              <label className="block text-gray-600 mb-1">Phone*</label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                readOnly={viewOnly}
                className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-[#7E4363]"
              />
              {errors.phone && (
                <p className="text-red-500 text-sm">{errors.phone}</p>
              )}
            </div>

            <div>
              <label className="block text-gray-600 mb-1">Email</label>
              <input
                type="email"
                name="email"
                value={formData.email || ""}
                onChange={handleChange}
                readOnly={viewOnly}
                className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-[#7E4363]"
              />
              {errors.email && (
                <p className="text-red-500 text-sm">{errors.email}</p>
              )}
            </div>
          </div>
        </div>

        {/* Website (full width below) */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div>
            <label className="block text-gray-600 mb-1">Website</label>
            <input
              type="link"
              name="website"
              value={formData.website}
              readOnly={viewOnly}
              onChange={handleChange}
              className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-[#7E4363]"
            />
            {errors.website && (
              <p className="text-red-500 text-sm">{errors.website}</p>
            )}
          </div>
          <div>
            <label className="block text-gray-600 mb-1">Admin*</label>
            <select
              name="admin"
              value={formData.admin}
              onChange={handleChange}
              readOnly={viewOnly}
              className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
            >
              <option value="">Select Admin</option>
              {users.map((u) => (
                <option key={u.id} value={u.name}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-gray-600 mb-1">GST Number</label>
            <input
              type="text"
              name="gstnumber"
              value={formData.gstnumber}
              readOnly={viewOnly}
              onChange={handleChange}
              className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
            />
          </div>
          {/* Status */}
          <div className="flex flex-col ">
            <label className="block text-gray-700  mb-1">Status</label>
            <label className="inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={formData.status === "ACTIVE"}
                disabled={viewOnly}
                onChange={() =>
                  setFormData((prev) => ({
                    ...prev,
                    status: prev.status === "ACTIVE" ? "INACTIVE" : "ACTIVE",
                  }))
                }
              />
              <div
                className={`relative w-11 h-6 bg-gray-200 rounded-full peer-focus:ring-2 peer-focus:ring-[#7E4363]
        peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px]
        after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all
        peer-checked:bg-[#7E4363]
        ${viewOnly ? "opacity-50 cursor-not-allowed" : ""}`}
              ></div>
              <span className="ml-2 text-sm text-gray-700">
                {formData.status === "ACTIVE" ? "Active" : "Inactive"}
              </span>
            </label>
          </div>
        </div>

        {!viewOnly && (
          <div className="flex justify-end mt-6 space-x-4">
            <button
              type="button"
              onClick={() => navigate("/companies")}
              className="px-8 py-2.5 bg-[#7E4363] text-white rounded-lg transition hover:bg-[#6a3553] shadow-md font-semibold"
            >
              CANCEL
            </button>
            <button
              type="submit"
              className="px-8 py-2.5 bg-[#7E4363] text-white rounded-lg transition hover:bg-[#6a3553] shadow-md font-semibold"
            >
              {existingCompany ? "UPDATE" : "SUBMIT"}
            </button>
          </div>
        )}
      </form>
    </div>
  );
};

export default AddCompany;
