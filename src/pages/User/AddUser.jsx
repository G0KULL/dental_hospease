import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FaFileUpload, FaTrashAlt, FaEye, FaEyeSlash } from "react-icons/fa";
import {
  Shield,
  UserRound,
  Stethoscope,
  Eye,
  Pill,
  Glasses,
  HeartHandshake,
  Calculator,
} from "lucide-react";
import Swal from "sweetalert2";

const USER_TYPES = [
  {
    id: "admin",
    label: "Admin",
    icon: Shield,
    desc: "Full system access",
    color: "bg-blue-50 text-blue-600 border-blue-100",
  },
  {
    id: "receptionist",
    label: "Receptionist",
    icon: UserRound,
    desc: "Front desk & scheduling",
    color: "bg-emerald-50 text-emerald-600 border-emerald-100",
  },
  {
    id: "doctor",
    label: "Doctor",
    icon: Stethoscope,
    desc: "Consultations & treatments",
    color: "bg-rose-50 text-rose-600 border-rose-100",
  },
  {
    id: "optometrist",
    label: "Optometrist",
    icon: Eye,
    desc: "Eye exams & optometry",
    color: "bg-indigo-50 text-indigo-600 border-indigo-100",
  },
  {
    id: "pharmacist",
    label: "Pharmacist",
    icon: Pill,
    desc: "Pharmacy & stock control",
    color: "bg-amber-50 text-amber-600 border-amber-100",
  },
  {
    id: "optician",
    label: "Optician",
    icon: Glasses,
    desc: "Optical products & sales",
    color: "bg-cyan-50 text-cyan-600 border-cyan-100",
  },
  {
    id: "counsellor",
    label: "Counsellor",
    icon: HeartHandshake,
    desc: "Patient counseling",
    color: "bg-purple-50 text-purple-600 border-purple-100",
  },
  {
    id: "accountant",
    label: "Accountant",
    icon: Calculator,
    desc: "Financials & billing",
    color: "bg-slate-50 text-slate-600 border-slate-100",
  },
];

const AddUser = () => {
  const navigate = useNavigate();
  const API_BASE = import.meta.env.VITE_API_BASE;
  const location = useLocation();

  const userData = location.state?.user || null;
  const mode = location.state?.mode || "add";
  const readOnly = mode === "view";
  const token = localStorage.getItem("token");

  const [userType, setUserType] = useState(userData?.user_type || "");
  const [showPassword, setShowPassword] = useState(false);
  const [companies, setCompanies] = useState([]);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // 🔹 Initialize form state
  const [formData, setFormData] = useState({
    name: userData?.name || "",
    gender: userData?.gender || "",
    dob: userData?.dob || "",
    age: userData?.age || "",
    blood_group: userData?.blood_group || "",
    contact: userData?.phone || "",
    email: userData?.email || "",
    address: userData?.address || "",
    company: userData?.company_id || "",
    education: userData?.education || "",
    certificates: userData?.certificates || [],
    photo: userData?.photo || null,
    password: "",
    staticIP: userData?.staticIP || "",
    status: userData?.is_active ?? true,
  });

  // 🔹 Fetch companies dynamically
  useEffect(() => {
    const fetchCompanies = async () => {
      if (!token) return console.error("No auth token found");

      try {
        const res = await fetch(`${API_BASE}/companies/`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) throw new Error("Failed to fetch companies");

        const data = await res.json();

        if (!Array.isArray(data))
          throw new Error("Companies response is not an array");

        // Filter to show only active companies
        const activeCompanies = data.filter(
          (company) => company.status === "ACTIVE",
        );
        setCompanies(activeCompanies);
      } catch (err) {
        console.error("Error fetching companies:", err);
        setCompanies([]);
      }
    };

    fetchCompanies();
  }, []);

  // 🔹 Update form when userData changes (for edit/view)
  useEffect(() => {
    if (userData) {
      setFormData((prev) => ({
        ...prev,
        ...userData,
        blood_group: userData.blood_group || "",
        contact: userData.phone || "",
        company: userData.company_id || "",
        status: !!userData.is_active,
      }));
      setUserType(userData.user_type || "");
    }
  }, [userData]);

  const resolveUserPhoto = () => {
    if (formData.photo instanceof File) {
      return URL.createObjectURL(formData.photo);
    }
    if (typeof formData.photo === "string" && formData.photo) {
      return formData.photo.startsWith("http")
        ? formData.photo
        : `${API_BASE}/${formData.photo}`;
    }
    return "/user3.png"; // public/user.png
  };

  // 🔹 Validation logic
  const validateForm = () => {
    const newErrors = {};
    const { name, gender, contact, email, company, address, password } =
      formData;

    if (!name.trim()) newErrors.name = "Name is required.";
    if (!gender) newErrors.gender = "Select Gender.";

    const contactRegex = /^\+?\d{0,4}?[-\s()]?\d{6,15}$/;
    if (!contact) {
      newErrors.contact = "Phone number is required";
    } else if (!contactRegex.test(contact.replace(/\s+/g, ""))) {
      newErrors.contact = "Enter a valid phone number.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email?.trim()) {
      newErrors.email = "Email is required.";
    } else if (!emailRegex.test(email)) {
      newErrors.email = "Enter a valid email address.";
    }

    if (!company) newErrors.company = "Please select a company.";
    if (!address.trim()) newErrors.address = "Address is required.";
    if (mode === "add" && !password)
      newErrors.password = "Password is required.";

    return newErrors;
  };

  // 🔹 Handle inputs
  const handleChange = (e) => {
    const { name, value, files } = e.target;

    // --- Auto calculate AGE when DOB changes ---
    if (name === "dob") {
      const dob = new Date(value);
      const today = new Date();

      let age = today.getFullYear() - dob.getFullYear();
      const m = today.getMonth() - dob.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
        age--;
      }

      setFormData((prev) => ({
        ...prev,
        dob: value,
        age: age >= 0 ? age : "",
      }));

      return;
    }

    // --- Auto calculate DOB when AGE changes ---
    if (name === "age") {
      const age = Number(value);
      if (age >= 0 && age <= 120) {
        const today = new Date();
        const calculatedDOB = new Date(
          today.getFullYear() - age,
          today.getMonth(),
          today.getDate(),
        );

        const dobFormatted = calculatedDOB.toISOString().split("T")[0];

        setFormData((prev) => ({
          ...prev,
          age: value,
          dob: dobFormatted,
        }));
      } else {
        // Invalid age → only update age
        setFormData((prev) => ({
          ...prev,
          age: value,
        }));
      }

      return;
    }

    // ---- File Inputs ----
    if (name === "photo") {
      setFormData((prev) => ({ ...prev, photo: files[0] }));
      return;
    }

    if (name === "certificates") {
      setFormData((prev) => ({
        ...prev,
        certificates: [...prev.certificates, ...files],
      }));
      return;
    }

    // ---- Default input handler ----
    // Clear server / field-specific errors when user types
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    setServerError("");

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleToggleStatus = () =>
    !readOnly && setFormData((prev) => ({ ...prev, status: !prev.status }));

  const removeCertificate = (index) => {
    if (readOnly) return;
    setFormData((prev) => ({
      ...prev,
      certificates: prev.certificates.filter((_, i) => i !== index),
    }));
  };

  const checkPasswordStrength = (password) => {
    if (password.length < 6) return "Weak";
    if (password.match(/[A-Z]/) && password.match(/[0-9]/)) return "Strong";
    return "Medium";
  };

  // 🔹 Submit logic
  const handleSubmit = async (e) => {
    e.preventDefault();

    // reset server errors
    setServerError("");
    setErrors({});

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      Swal.fire(
        "Validation Error",
        "Please fix validation errors before submitting!",
        "error",
      );
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);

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

    let photoPath = formData.photo;
    if (formData.photo instanceof File)
      photoPath = await uploadFile(formData.photo, "users/photo");

    const certPaths = [];
    for (const file of formData.certificates || []) {
      if (file instanceof File) {
        const p = await uploadFile(file, "users/certificates");
        if (p) certPaths.push(p);
      } else {
        certPaths.push(file);
      }
    }

    const payload = {
      name: formData.name,
      gender: formData.gender,
      dob: formData.dob,
      age: parseInt(formData.age) || null,
      blood_group: formData.blood_group,
      phone: formData.contact,
      email: formData.email,
      address: formData.address,
      education: formData.education,
      certificates: certPaths,
      photo: photoPath,
      staticIP: formData.staticIP,
      is_active: formData.status,
      user_type: userType,
      password: formData.password || undefined,
      company_id: parseInt(formData.company),
    };

    const url =
      mode === "edit"
        ? `${API_BASE}/users/${userData.id}`
        : `${API_BASE}/users/`;
    const method = mode === "edit" ? "PUT" : "POST";

    try {
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });

      // Try to parse JSON safely
      let data = null;
      try {
        data = await response.json();
      } catch (jsonErr) {
        // Non-JSON response
        data = null;
      }

      if (!response.ok) {
        // Typical FastAPI shape: { detail: "string" } or { detail: [...] }
        let detailMessage = `Failed to ${mode === "edit" ? "update" : "create"} user.`;

        if (data && data.detail) {
          if (Array.isArray(data.detail)) {
            // It's a validation error array
            detailMessage = data.detail.map((err) => err.msg).join("\n");
          } else {
            // It's a simple string error (e.g. "Email already exists")
            detailMessage = data.detail;
          }
        } else if (data && data.message) {
          detailMessage = data.message;
        }

        // Set banner error
        setServerError(detailMessage);

        // Show SweetPopup
        Swal.fire("Error", detailMessage, "error");

        // Also attempt to attach to the relevant field (contact) if the message references phone
        const lower = String(detailMessage).toLowerCase();
        if (
          lower.includes("phone") ||
          lower.includes("phone number") ||
          lower.includes("phone_number") ||
          lower.includes("mobile")
        ) {
          setErrors((prev) => ({ ...prev, contact: detailMessage }));
        } else if (lower.includes("email")) {
          setErrors((prev) => ({ ...prev, email: detailMessage }));
        } else {
          // If you want to map other errors to fields, extend here.
        }

        return;
      }

      // success
      if (
        mode === "edit" &&
        userData?.id?.toString() === localStorage.getItem("user_id")
      ) {
        if (photoPath && typeof photoPath === "string") {
          localStorage.setItem("user_photo", photoPath);
        }
      }
      Swal.fire("Success!", "User added successfully!", "success");
      navigate("/UserPage");
    } catch (err) {
      console.error(err);
      setServerError("Server error. Please try again later.");
    } finally {
      setSubmitting(false);
    }
  };

  // 🔹 Handle user type change (redirect for doctors)
  const handleUserTypeChange = (e) => {
    const selected = e.target.value;
    setUserType(selected);
    if (selected === "doctor") navigate("/doctors/add");
  };

  return (
    <div className="responsive-container mt-6 sm:mt-10">
      <h1 className="text-2xl sm:text-3xl font-bold mb-6 text-gray-800">
        {mode === "edit"
          ? "Edit User"
          : mode === "view"
            ? "View User"
            : "Add User"}
      </h1>

      {/* Select user type (for Add mode) */}
      {mode === "add" && !userType && (
        <div className="mb-10 w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
          <label className="block mb-6 text-xl font-bold text-gray-800 text-center sm:text-left">
            What type of user are you adding?
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {USER_TYPES.map((type) => {
              const Icon = type.icon;
              return (
                <button
                  key={type.id}
                  onClick={() =>
                    handleUserTypeChange({ target: { value: type.id } })
                  }
                  className="flex flex-col items-center text-center p-6 rounded-2xl border-2 transition-all duration-300 hover:scale-[1.03] hover:shadow-lg bg-white hover:border-[#7E4363] group relative overflow-hidden"
                >
                  <div
                    className={`p-4 rounded-xl mb-4 transition-colors duration-300 ${type.color} group-hover:bg-[#7E4363] group-hover:text-white`}
                  >
                    <Icon size={32} />
                  </div>
                  <h3 className="font-bold text-gray-800 mb-1">{type.label}</h3>
                  <p className="text-xs text-gray-500 leading-tight">
                    {type.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Badge for selected user type */}
      {userType && userType !== "Doctor" && (
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pt-2">
          <div className="flex items-center gap-3">
            <span className="px-6 sm:px-8 py-2 sm:py-3 bg-[#7E4363] text-white rounded-full text-xl sm:text-2xl font-medium shadow">
              {userType}
            </span>
          </div>
          {mode === "add" && (
            <button
              onClick={() => setUserType("")}
              className="px-4 py-1.5 text-xs font-bold text-[#7E4363] uppercase tracking-wider border border-[#7E4363]/30 rounded-full hover:bg-[#7E4363] hover:text-white transition-all duration-300"
            >
              Change User Type
            </button>
          )}
        </div>
      )}

      {userType && (
        <>
          {/* Server error banner (A) */}
          <form
            onSubmit={handleSubmit}
            className="bg-[#F7DACD] p-4 sm:p-8 rounded-xl space-y-8 shadow-inner"
          >
            {/* ===== BASIC INFORMATION ===== */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              {/* LEFT (Form fields) */}
              <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Company */}
                <div>
                  <label className="block mb-1 font-medium">Company*</label>
                  <select
                    name="company"
                    value={formData.company}
                    onChange={handleChange}
                    disabled={readOnly}
                    className="w-full border p-3 rounded-lg"
                  >
                    <option value="">Select Company</option>
                    {companies.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  {errors.company && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.company}
                    </p>
                  )}
                </div>

                {/* Name */}
                <div>
                  <label className="block mb-1 font-medium">Name*</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    readOnly={readOnly}
                    className="w-full border p-3 rounded-lg"
                  />
                  {errors.name && (
                    <p className="text-red-500 text-sm mt-1">{errors.name}</p>
                  )}
                </div>

                {/* Gender */}
                <div>
                  <label className="block mb-1 font-medium">Gender*</label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    disabled={readOnly}
                    className="w-full border p-3 rounded-lg"
                  >
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Others">Others</option>
                  </select>
                  {errors.gender && (
                    <p className="text-red-500 text-sm mt-1">{errors.gender}</p>
                  )}
                </div>

                {/* Age */}
                <div>
                  <label className="block mb-1 font-medium">Age*</label>
                  <input
                    type="number"
                    name="age"
                    value={formData.age}
                    onChange={handleChange}
                    readOnly={readOnly}
                    className="w-full border p-3 rounded-lg"
                  />
                </div>
              </div>

              {/* RIGHT (Profile Photo) */}
              <div className="flex flex-col items-center justify-start">
                <label className="block mb-2 font-medium">Profile Photo</label>

                <div className="relative">
                  <img
                    src={resolveUserPhoto()}
                    alt="Profile"
                    className="w-36 h-36 rounded-full object-cover border-4 border-[#7E4363] shadow-md"
                  />

                  {!readOnly && (
                    <label className="absolute bottom-2 right-2 bg-[#7E4363] text-white p-2 rounded-full cursor-pointer hover:bg-[#6a3553]">
                      ✏️
                      <input
                        type="file"
                        name="photo"
                        accept="image/*"
                        onChange={handleChange}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                {!readOnly && (
                  <p className="mt-2 text-xs text-gray-500">
                    JPG / PNG • Max 5MB
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-start w-full">
              {/* Date of Birth */}
              <div>
                <label className="block mb-1 font-medium">Date of Birth*</label>
                <input
                  type="date"
                  name="dob"
                  value={formData.dob}
                  onChange={handleChange}
                  readOnly={readOnly}
                  className="w-full border p-3 rounded-lg"
                />
              </div>

              <div>
                  <label className="block mb-1 font-medium">
                    Contact Number*
                  </label>
                  <input
                    type="text"
                    name="contact"
                    value={formData.contact}
                    onChange={handleChange}
                    readOnly={readOnly}
                    className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
                  />
                  {/* Field-level server error (B) - contact */}
                  {errors.contact && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.contact}
                    </p>
                  )}
                </div>

              
              <div>
                <label className="block mb-1 font-medium">Email*</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  readOnly={readOnly}
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
                />
                {errors.email && (
                  <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                )}
              </div>
            </div>
            {/* Row 3 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-6">
                {/* Blood Group */}
              <div>
                <label className="block mb-1 font-medium">Blood Group</label>
                <input
                  type="text"
                  name="blood_group"
                  value={formData.blood_group}
                  onChange={handleChange}
                  readOnly={readOnly}
                  className="w-full border p-3 rounded-lg"
                />
              </div>
                <div>
                  <label className="block mb-1 font-medium">
                    Educational Qualification
                  </label>
                  <input
                    type="text"
                    name="education"
                    value={formData.education}
                    onChange={handleChange}
                    readOnly={readOnly}
                    className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block mb-1 font-medium">Address*</label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  readOnly={readOnly}
                  rows="4"
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
                />
                {errors.address && (
                  <p className="text-red-500 text-sm mt-1">{errors.address}</p>
                )}
              </div>
            </div>

            {/* row 4 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Certificates Upload */}
              <div>
                <label className="block mb-1 font-medium">Certificates</label>
                {!readOnly && (
                  <input
                    type="file"
                    name="certificates"
                    multiple
                    onChange={handleChange}
                    readOnly={readOnly}
                    className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[#7E4363] file:text-white hover:file:bg-[#9b5778]"
                    disabled={readOnly}
                  />
                )}
                {/* Show Uploaded Files */}
                <ul className="mt-2 space-y-1">
                  {formData.certificates.map((file, index) => {
                    const fileName =
                      typeof file === "string"
                        ? file.split("/").pop()
                        : file.name;
                    return (
                      <li
                        key={index}
                        className="flex justify-between items-center text-sm bg-white px-3 py-1 rounded-lg"
                      >
                        <span
                          className="truncate max-w-[200px]"
                          title={fileName}
                        >
                          {fileName}
                        </span>
                        <div className="flex items-center gap-2">
                          {typeof file === "string" && (
                            <a
                              href={`${API_BASE}/${file}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:text-blue-800 text-xs font-semibold"
                            >
                              View
                            </a>
                          )}
                          {!readOnly && (
                            <FaTrashAlt
                              className="text-red-500 cursor-pointer"
                              onClick={() => removeCertificate(index)}
                            />
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
              <div>
                <label className="block mb-1 font-medium">Password*</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    readOnly={readOnly}
                    className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none pr-10"
                  />
                  {errors.password && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.password}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-gray-500"
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
                {formData.password && (
                  <p
                    className={`mt-1 text-sm ${
                      checkPasswordStrength(formData.password) === "Strong"
                        ? "text-green-600"
                        : checkPasswordStrength(formData.password) === "Medium"
                          ? "text-yellow-600"
                          : "text-red-600"
                    }`}
                  >
                    Password Strength:{" "}
                    {checkPasswordStrength(formData.password)}
                  </p>
                )}
              </div>

              {/* Static IP */}
              <div>
                <label className="block mb-1 font-medium">Static IP</label>
                <input
                  type="text"
                  name="staticIP"
                  value={formData.staticIP}
                  onChange={handleChange}
                  readOnly={readOnly}
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
                />
              </div>

              {/* Status Toggle */}
              <div className="flex flex-col gap-2">
                <label className="font-medium">Status:</label>
                <button
                  type="button"
                  onClick={handleToggleStatus}
                  disabled={readOnly}
                  className={`relative inline-flex h-6 w-12 items-center rounded-full transition ${formData.status ? "bg-[#7E4363]" : "bg-gray-400"}`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${formData.status ? "translate-x-6" : "translate-x-1"}`}
                  />
                </button>
                <span
                  className={`text-sm ${formData.status ? "text-[#7E4363]" : "text-gray-600"}`}
                >
                  {formData.status ? "Active" : "Inactive"}
                </span>
              </div>
            </div>

            {/* row 5 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-start w-full">
              {/* Password */}

              {/* Buttons aligned to the right */}
              {!readOnly && (
                <div className="col-span-1 sm:col-span-2 lg:col-span-3 flex justify-end mt-8 space-x-4 border-t border-[#7E4363]/20 pt-8">
                  <button
                    type="button"
                    onClick={() => navigate("/UserPage")}
                    disabled={submitting}
                    className="px-6 py-2.5 border border-[#7E4363] text-[#7E4363] rounded-lg transition hover:bg-[#7E4363]/5 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-8 py-2.5 bg-[#7E4363] text-white rounded-lg transition hover:bg-[#6a3553] shadow-md font-semibold disabled:bg-gray-400 disabled:cursor-not-allowed min-w-[100px]"
                  >
                    {submitting
                      ? "SAVING..."
                      : mode === "edit"
                        ? "UPDATE"
                        : "SUBMIT"}
                  </button>
                </div>
              )}
            </div>
          </form>
        </>
      )}
    </div>
  );
};

export default AddUser;
