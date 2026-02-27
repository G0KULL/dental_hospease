import React, { useState, useEffect } from "react";
import { FaUpload, FaChevronDown } from "react-icons/fa";
import Select from "react-select";
import ISO6391 from "iso-639-1";
import { FaFileUpload, FaTrashAlt, FaEye, FaEyeSlash } from "react-icons/fa";
import { useParams, useNavigate } from "react-router-dom";

import Swal from "sweetalert2";

export default function AddDoctor() {
  const [showDays, setShowDays] = useState(false);
  const [showTeleconsultation, setShowTeleconsultation] = useState(false);
  const [showOnCall, setShowOnCall] = useState(false);
  const token = localStorage.getItem("token");
  const navigate = useNavigate();
  const API_BASE = import.meta.env.VITE_API_BASE;
  const [submitting, setSubmitting] = useState(false);

  const handleChangeUserType = () => {
    navigate("/AddUser");
  };

  const languagesList = ISO6391.getAllNames().map((lang) => ({
    value: lang,
    label: lang,
  }));

  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    company_id: "",
    fullName: "",
    gender: "",
    dob: "",
    registrationNo: "",
    blood_group: "",
    age: "",
    contactNumber: "",
    education: "",
    email: "",
    address: "",
    profilePhoto: null,
    specialization: "",
    licenseNo: "",
    issuingCouncil: "",
    consultationFee: "",
    languages: [],
    certifications: [],
    years: "",
    previous: "",
    Designation: "",
    Duration: "",
    status: true,
    awards: "",
    experienceCertificate: [],
    password: "",
    staticIP: "",
    prefix: "",

    availableDays: {
      Mon: { active: false, am: false, pm: false },
      Tue: { active: false, am: false, pm: false },
      Wed: { active: false, am: false, pm: false },
      Thurs: { active: false, am: false, pm: false },
      Fri: { active: false, am: false, pm: false },
      Sat: { active: false, am: false, pm: false },
    },
    teleconsultationDays: {
      Mon: { active: false, am: false, pm: false },
      Tue: { active: false, am: false, pm: false },
      Wed: { active: false, am: false, pm: false },
      Thurs: { active: false, am: false, pm: false },
      Fri: { active: false, am: false, pm: false },
      Sat: { active: false, am: false, pm: false },
    },
    onCallDays: {
      Mon: { active: false, am: false, pm: false },
      Tue: { active: false, am: false, pm: false },
      Wed: { active: false, am: false, pm: false },
      Thurs: { active: false, am: false, pm: false },
      Fri: { active: false, am: false, pm: false },
      Sat: { active: false, am: false, pm: false },
    },
  });

  const { mode, id } = useParams(); // mode = "add" | "edit" | "view"

  useEffect(() => {
    if ((mode === "edit" || mode === "view") && id) {
      // Fetch doctor data by ID
      const fetchDoctor = async () => {
        try {
          const res = await fetch(`${API_BASE}/doctors/${id}`, {
            headers: {
              Authorization: `Bearer ${token}`, // ✅ add this
            },
          });
          if (!res.ok) throw new Error("Failed to fetch doctor");
          const data = await res.json();
          setFormData({
            ...formData,
            ...data,
            fullName: data.user?.name,
            contactNumber: data.user?.phone,
            email: data.user?.email,
            profilePhoto: data.user?.photo || null,
            gender: data.user?.gender,
            dob: data.user?.dob,
            registrationNo: data.registration_no,
            blood_group: data.user?.blood_group,
            education: data.user?.education,
            age: data.user?.age,
            address: data.user?.address,
            password: data.user?.password,
            specialization: data.specialization,
            certifications: data.certifications || [],
            experienceCertificate: data.experience_certificate || [],
            licenseNo: data.license_no,
            issuingCouncil: data.issuing_council,
            consultationFee: data.consultation_fee,
            languages: data.languages
              ? data.languages.map((lang) => ({ label: lang, value: lang }))
              : [],
            staticIP: data.user?.staticIP,
            prefix: data.prefix,
            years: data.years_of_experience,
            previous: data.previous_employer,
            Designation: data.designation,
            Duration: data.duration,
            awards: data.awards,
            status: data.user?.is_active,
            companyName: data.company?.name, // Store company name for view mode
          });
        } catch (err) {
          console.error(err);
        }
      };
      fetchDoctor();
    }
  }, [mode, id]);

  const isReadOnly = mode === "view";

  const resolveDoctorPhoto = () => {
    if (formData.profilePhoto instanceof File) {
      return URL.createObjectURL(formData.profilePhoto);
    }
    if (typeof formData.profilePhoto === "string" && formData.profilePhoto) {
      return formData.profilePhoto.startsWith("http")
        ? formData.profilePhoto
        : `${API_BASE}/${formData.profilePhoto}`;
    }
    return "/user3.png";
  };
  const [errors, setErrors] = useState({});
  const validateForm = () => {
    const newErrors = {};
    const {
      company_id,
      fullName,
      gender,
      email,
      contactNumber,
      password,
      education,
      specialization,
      licenseNo,
      issuingCouncil,
      consultationFee,
      languages,
      certifications,
    } = formData;

    if (!company_id) newErrors.company_id = "Company is required.";
    if (!fullName || fullName.trim().length < 2)
      newErrors.fullName = "Name is required.";
    if (!gender) newErrors.gender = "Gender is required.";

    const emailRegex = /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/;
    if (!email) {
      newErrors.email = "Email is required.";
    } else if (!emailRegex.test(email)) {
      newErrors.email = "Invalid email address.";
    }

    const phoneRegex = /^\+?\d{0,4}?[-\s()]?\d{6,15}$/;
    if (!contactNumber) {
      newErrors.contactNumber = "Contact number is required.";
    } else if (!phoneRegex.test(contactNumber.replace(/\s+/g, ""))) {
      newErrors.contactNumber = "Phone must be 10–15 digits.";
    }

    if (mode === "add" && (!password || password.length < 5)) {
      newErrors.password =
        "Password is required and must be at least 5 characters.";
    }

    if (!education?.trim())
      newErrors.education = "Educational Qualification is required.";
    if (!specialization?.trim())
      newErrors.specialization = "Specialization is required.";
    if (!licenseNo?.trim()) newErrors.licenseNo = "License Number is required.";
    if (!issuingCouncil?.trim())
      newErrors.issuingCouncil = "Issuing Council is required.";

    if (!consultationFee || isNaN(consultationFee)) {
      newErrors.consultationFee = "Consultation Fee must be a valid number.";
    }

    if (languages.length === 0)
      newErrors.languages = "At least one language must be selected.";
    if (certifications.length === 0)
      newErrors.certifications = "At least one certification file is required.";

    return newErrors;
  };

  const [companies, setCompanies] = useState([]);
  const fetchCompanies = async () => {
    try {
      const response = await fetch(`${API_BASE}/companies/`, {
        headers: {
          Authorization: `Bearer ${token}`, // ✅ add this
        },
      });
      if (!response.ok) throw new Error("Failed to fetch companies");
      const data = await response.json();
      // Filter for active companies only
      const activeCompanies = data.filter((c) => c.status === "ACTIVE");
      setCompanies(activeCompanies);
    } catch (error) {
      console.error("Error fetching companies:", error);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    // --- Handle multiple file uploads ---
    if (name === "certifications" || name === "experienceCertificate") {
      if (files && files.length > 0) {
        setFormData((prev) => ({
          ...prev,
          [name]: [...prev[name], ...files],
        }));
      }
      return;
    }

    // --- Handle single file uploads ---
    if (files && files.length > 0) {
      setFormData((prev) => ({ ...prev, [name]: files[0] }));
      return;
    }

    // --- Handle select with numeric value ---
    if (name === "company_id") {
      setFormData((prev) => ({ ...prev, [name]: parseInt(value) }));
      return;
    }

    // --- Handle DOB change → calculate Age ---
    if (name === "dob") {
      let ageVal = "";
      if (value) {
        const dobDate = new Date(value);
        const now = new Date();
        let age = now.getFullYear() - dobDate.getFullYear();
        const m = now.getMonth() - dobDate.getMonth();
        if (m < 0 || (m === 0 && now.getDate() < dobDate.getDate())) age--;
        ageVal = age >= 0 ? age.toString() : "";
      }
      setFormData((prev) => ({ ...prev, dob: value, age: ageVal }));
      return;
    }

    // --- Handle Age change → calculate DOB ---
    if (name === "age") {
      const ageNum = Number(value);
      if (!isNaN(ageNum) && ageNum >= 0 && ageNum <= 120) {
        const today = new Date();
        const calculatedDOB = new Date(
          today.getFullYear() - ageNum,
          today.getMonth(),
          today.getDate(),
        );
        const dobFormatted = calculatedDOB.toISOString().split("T")[0];
        setFormData((prev) => ({ ...prev, age: value, dob: dobFormatted }));
      } else {
        setFormData((prev) => ({ ...prev, age: value }));
      }
      return;
    }

    // --- Default input handling ---
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleToggle = () =>
    setFormData((prev) => ({ ...prev, status: !prev.status }));

  const removeCertificate = (index) => {
    const updatedFiles = formData.certifications.filter((_, i) => i !== index);
    setFormData((prev) => ({ ...prev, certifications: updatedFiles }));
  };

  const toggleTimeSlot = (section, day, field) => {
    setFormData((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [day]: { ...prev[section][day], [field]: !prev[section][day][field] },
      },
    }));
  };

  const checkPasswordStrength = (password) => {
    if (password.length < 6) return "Weak";
    if (password.match(/[A-Z]/) && password.match(/[0-9]/)) return "Strong";
    return "Medium";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      Swal.fire({
        icon: "error",
        title: "Validation Error",
        text: "Please fix validation errors before submitting.",
      });
      return;
    }

    setSubmitting(true);

    // File upload helpers (same as before)
    // Upload a single file
    const uploadFile = async (file, category = "users/photo") => {
      if (!file) return null;
      if (typeof file === "string") return file; // Already uploaded path

      const fd = new FormData();
      fd.append("file", file); // ✅ File object

      const res = await fetch(
        `${API_BASE}/patients/upload/?category=${category}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: fd,
        },
      );

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Upload failed: ${res.status} ${text}`);
      }

      const data = await res.json();
      return data.file_path;
    };

    // Upload multiple files
    const uploadMultipleFiles = async (files, category = "users/photo") => {
      if (!files || files.length === 0) return [];
      const paths = [];

      for (let file of files) {
        const path = await uploadFile(file, category);
        if (path) paths.push(path);
      }

      return paths;
    };

    const uploadedProfile = await uploadFile(
      formData.profilePhoto,
      "users/photo",
    );
    const uploadedCert = await uploadMultipleFiles(
      formData.certifications,
      "users/certificates",
    );
    const uploadedExpCert = await uploadMultipleFiles(
      formData.experienceCertificate,
      "users/certificates",
    );

    // Common payloads
    const userPayload = {
      company_id: parseInt(formData.company_id),
      name: formData.fullName,
      gender: formData.gender,
      dob: formData.dob,
      blood_group: formData.blood_group,
      age: formData.age,
      email: formData.email,
      phone: formData.contactNumber,
      education: formData.education,
      address: formData.address,

      user_type: "doctor",
      is_active: formData.status,
      password: formData.password,
      photo: uploadedProfile,
    };

    const doctorPayload = {
      name: formData.fullName,
      prefix: formData.prefix,
      registration_no: formData.registrationNo,
      specialization: formData.specialization,
      license_no: formData.licenseNo,
      issuing_council: formData.issuingCouncil,
      consultation_fee: parseInt(formData.consultationFee),
      languages: formData.languages.map((l) => l.label), // ✅ array of strings
      years_of_experience: formData.years,
      previous_employer: formData.previous,
      designation: formData.Designation,
      duration: formData.Duration,
      awards: formData.awards,
      certifications: uploadedCert,
      experience_certificate: uploadedExpCert,
      user: userPayload,
    };

    try {
      if (mode === "edit" && id) {
        // 🔄 Update existing doctor + user
        await fetch(`${API_BASE}/users/${formData.user}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`, // ✅ add token here
          },
          body: JSON.stringify(userPayload),
        });

        const doctorRes = await fetch(`${API_BASE}/doctors/${id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`, // ✅ add token here
          },
          body: JSON.stringify(doctorPayload),
        });

        if (!doctorRes.ok) throw new Error("Doctor update failed");

        // Sync localStorage if editing self
        if (id?.toString() === localStorage.getItem("doctor_id")) {
          if (uploadedProfile && typeof uploadedProfile === "string") {
            localStorage.setItem("user_photo", uploadedProfile);
          }
        }

        Swal.fire({
          icon: "success",
          title: "Success",
          text: "Doctor updated successfully!",
        });
        navigate("/doctors");
      } else {
        // 🆕 Create new doctor + user
        const userRes = await fetch(`${API_BASE}/users/`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`, // ✅ add token here
          },
          body: JSON.stringify(userPayload),
        });

        if (!userRes.ok)
          throw new Error(`User creation failed: ${userRes.status}`);
        const userData = await userRes.json();

        const doctorRes = await fetch(`${API_BASE}/doctors/`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`, // ✅ add token here
          },
          body: JSON.stringify({ ...doctorPayload, user: userPayload }),
        });

        if (!doctorRes.ok)
          throw new Error(`Doctor creation failed: ${doctorRes.status}`);
        Swal.fire({
          icon: "success",
          title: "Success",
          text: "Doctor created successfully!",
        });
        navigate("/doctors");
      }
    } catch (error) {
      console.error("❌ Error:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to save doctor. Check console for details.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Reusable days dropdown
  const DaysDropdown = ({ label, section, show, setShow }) => (
    <div className="relative">
      <label className="block text-1xl font-poppins text-gray-800 mb-1">
        {label}*
      </label>
      <div
        className="p-2 rounded-lg border w-1/2 h-10 flex items-center justify-between bg-white cursor-pointer"
        onClick={() => setShow(!show)}
      >
        <span>
          {Object.entries(formData[section] || {})
            .filter(([day, val]) => val.active)
            .map(
              ([day, val]) =>
                `${day} ${val.am ? "AM" : ""}${val.pm ? " PM" : ""}`,
            )
            .join(", ") || "Select days"}
        </span>
        <FaChevronDown className="text-gray-500" />
      </div>
      {show && (
        <div className="absolute mt-2 bg-[D7EAEB#] border rounded-lg shadow-lg p-3 w-56 z-10">
          {Object.keys(formData[section]).map((day) => (
            <div key={day} className="flex items-center mb-2">
              <button
                type="button"
                onClick={() => toggleTimeSlot(section, day, "active")}
                className={`w-10 h-6 flex items-center rounded-full p-1 mr-2 transition ${
                  formData[section][day].active ? "bg-green-500" : "bg-black"
                }`}
              >
                <div
                  className={`bg-white w-4 h-4 rounded-full shadow-md transform transition ${
                    formData[section][day].active
                      ? "translate-x-4"
                      : "translate-x-0"
                  }`}
                />
              </button>
              <span className="mr-2 w-10">{day}</span>
              <label className="flex items-center mr-2">
                <input
                  type="checkbox"
                  checked={formData[section][day].am}
                  disabled={!formData[section][day].active}
                  onChange={() => toggleTimeSlot(section, day, "am")}
                  readOnly={isReadOnly}
                  className="mr-1"
                />
                <span className="text-sm">AM</span>
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData[section][day].pm}
                  disabled={!formData[section][day].active}
                  onChange={() => toggleTimeSlot(section, day, "pm")}
                  readOnly={isReadOnly}
                  className="mr-1"
                />
                <span className="text-sm">PM</span>
              </label>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="p-6 space-y-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-4xl font-bold">
          {mode === "edit"
            ? "Edit Doctor"
            : mode === "view"
              ? "View Doctor"
              : "Add New Doctor"}
        </h1>

        {mode === "add" && (
          <button
            onClick={() => setUserType("")}
            className="px-4 py-1.5 text-xs font-bold text-[#7E4363] uppercase tracking-wider border border-[#7E4363]/30 rounded-full hover:bg-[#7E4363] hover:text-white transition-all duration-300"
          >
            Change User Type
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Personal Info */}
        <div className="bg-[#F7DACD] p-4 sm:p-8 rounded-xl shadow-inner space-y-8">
          {/* ===== BASIC INFORMATION ===== */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* LEFT (Form fields) */}
            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Company */}
              <div>
                <label className="block mb-1 font-medium">Company*</label>
                {isReadOnly ? (
                  <input
                    type="text"
                    value={formData.companyName || ""}
                    readOnly
                    className="w-full h-12 border p-3 rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none bg-gray-100"
                  />
                ) : (
                  <select
                    name="company_id"
                    value={formData.company_id}
                    onChange={handleChange}
                    className="w-full h-12 border p-3 rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
                  >
                    <option value="">Select Company</option>
                    {companies.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                )}
                {errors.company_id && (
                  <p className="text-red-600 text-sm mt-1">
                    {errors.company_id}
                  </p>
                )}
              </div>

              {/* Name */}
              <div>
                <label className="block mb-1 font-medium">Full Name*</label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  readOnly={isReadOnly}
                  className="w-full h-12 p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
                />
                {errors.fullName && (
                  <p className="text-red-600 text-sm mt-1">{errors.fullName}</p>
                )}
              </div>

              {/* Gender */}
              <div>
                <label className="block mb-1 font-medium">Gender*</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  disabled={isReadOnly}
                  className="w-full h-12 border p-3 rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
                >
                  <option value="">Select</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Others">Others</option>
                  <option value="PreferNotToSay">PreferNotToSay</option>
                </select>
                {errors.gender && (
                  <p className="text-red-600 text-sm mt-1">{errors.gender}</p>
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
                  readOnly={isReadOnly}
                  className="w-full h-12 p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
                />
              </div>
            </div>

            {/* RIGHT (Profile Photo) */}
            <div className="flex flex-col items-center justify-start">
              <label className="block mb-2 font-medium">Profile Photo</label>

              <div className="relative">
                <img
                  src={resolveDoctorPhoto()}
                  alt="Profile"
                  className="w-36 h-36 rounded-full object-cover border-4 border-[#7E4363] shadow-md"
                />

                {!isReadOnly && (
                  <label className="absolute bottom-2 right-2 bg-[#7E4363] text-white p-2 rounded-full cursor-pointer hover:bg-[#6a3553]">
                    ✏️
                    <input
                      type="file"
                      name="profilePhoto"
                      accept="image/*"
                      onChange={handleChange}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              {!isReadOnly && (
                <p className="mt-2 text-xs text-gray-500">
                  JPG / PNG • Max 5MB
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-start w-full">
            {/* Registration No */}
            <div>
              <label className="block mb-1 font-medium">Registration No</label>
              <input
                type="text"
                name="registrationNo"
                value={formData.registrationNo}
                onChange={handleChange}
                readOnly={isReadOnly}
                className="w-full h-12 p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
              />
            </div>

            {/* Date of Birth */}
            <div>
              <label className="block mb-1 font-medium">Date of Birth*</label>
              <input
                type="date"
                name="dob"
                value={formData.dob}
                onChange={handleChange}
                readOnly={isReadOnly}
                className="w-full h-12 p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
              />
            </div>

            {/* Blood Group */}
            <div>
              <label className="block mb-1 font-medium">Blood Group</label>
              <input
                type="text"
                name="blood_group"
                value={formData.blood_group}
                onChange={handleChange}
                readOnly={isReadOnly}
                className="w-full h-12 p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
              />
            </div>

            {/* Contact Number */}
            <div>
              <label className="block mb-1 font-medium">Contact Number*</label>
              <input
                type="text"
                name="contactNumber"
                value={formData.contactNumber}
                onChange={handleChange}
                readOnly={isReadOnly}
                className="w-full h-12 p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
              />
              {errors.contactNumber && (
                <p className="text-red-600 text-sm mt-1">
                  {errors.contactNumber}
                </p>
              )}
            </div>

            {/* Educational Qualification */}
            <div>
              <label className="block mb-1 font-medium">
                Educational Qualification*
              </label>
              <input
                type="text"
                name="education"
                value={formData.education}
                onChange={handleChange}
                readOnly={isReadOnly}
                className="w-full h-12 p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
              />
              {errors.education && (
                <p className="text-red-600 text-sm mt-1">{errors.education}</p>
              )}
            </div>

            {/* Email Address */}
            <div>
              <label className="block mb-1 font-medium">Email Address*</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                readOnly={isReadOnly}
                className="w-full h-12 p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
              />
              {errors.email && (
                <p className="text-red-600 text-sm mt-1">{errors.email}</p>
              )}
            </div>

            {/* Address */}
            <div className="sm:col-span-2">
              <label className="block mb-1 font-medium">Address*</label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                readOnly={isReadOnly}
                className="w-full h-12 p-3 border rounded-lg resize-none focus:ring-2 focus:ring-[#7E4363] outline-none"
              />
              {errors.address && (
                <p className="text-red-600 text-sm mt-1">{errors.address}</p>
              )}
            </div>
          </div>

          {/* Row 4: Password, Static IP, Prefix, Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <label className="block mb-1 font-medium">Password*</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  readOnly={isReadOnly}
                  className="w-full h-12 p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none pr-10"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-gray-500"
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
                {errors.password && (
                  <p className="text-red-600 text-sm mt-1">{errors.password}</p>
                )}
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
                  Password Strength: {checkPasswordStrength(formData.password)}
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
                readOnly={isReadOnly}
                className="w-full h-12 p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
              />
            </div>

            {/* Prefix */}
            <div>
              <label className="block mb-1 font-medium">Prefix for Token</label>
              <input
                type="text"
                name="prefix"
                value={formData.prefix}
                onChange={handleChange}
                readOnly={isReadOnly}
                className="w-full h-12 p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
              />
            </div>

            {/* Status Toggle */}
            <div className="flex flex-col">
              <label className="block text-gray-700 font-medium mb-1">
                Status
              </label>
              <label className="inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={formData.status}
                  disabled={isReadOnly}
                  onChange={() =>
                    setFormData((prev) => ({ ...prev, status: !prev.status }))
                  }
                />
                <div
                  className={`relative w-11 h-6 bg-gray-200 rounded-full peer-focus:ring-2 peer-focus:ring-[#7E4363]
                    peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px]
                    after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all
                    peer-checked:bg-[#7E4363]
                    ${isReadOnly ? "opacity-50 cursor-not-allowed" : ""}`}
                ></div>
                <span className="ml-2 text-sm text-gray-700">
                  {formData.status ? "Active" : "Inactive"}
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Professional Info */}
        <h2 className="text-4xl font-bold">Professional Information*</h2>
        <div className="bg-[#F7DACD] p-10 rounded-xl grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-1xl font-poppins text-gray-800 mb-1">
              Specialization / Department*
            </label>
            <input
              type="text"
              name="specialization"
              value={formData.specialization}
              onChange={handleChange}
              readOnly={isReadOnly}
              className="w-full h-12 p-2 rounded-lg border text-sm"
            />
            {errors.specialization && (
              <p className="text-red-600 text-sm mt-1">
                {errors.specialization}
              </p>
            )}
          </div>

          {/* Medical Registration Number */}
          <div>
            <label className="block text-1xl font-poppins text-gray-800 mb-1">
              Medical Registration Number*
            </label>
            <input
              type="text"
              name="licenseNo"
              value={formData.licenseNo}
              onChange={handleChange}
              readOnly={isReadOnly}
              className="w-full h-12 p-2 rounded-lg border text-sm"
            />
            {errors.licenseNo && (
              <p className="text-red-600 text-sm mt-1">{errors.licenseNo}</p>
            )}
          </div>

          {/* Issuing Medical Council */}
          <div>
            <label className="block text-1xl font-poppins text-gray-800 mb-1">
              Issuing Medical Council*
            </label>
            <input
              type="text"
              name="issuingCouncil"
              value={formData.issuingCouncil}
              onChange={handleChange}
              readOnly={isReadOnly}
              className="w-full h-12 p-2 rounded-lg border text-sm"
            />
            {errors.issuingCouncil && (
              <p className="text-red-600 text-sm mt-1">
                {errors.issuingCouncil}
              </p>
            )}
          </div>

          {/* Consultation Fee */}
          <div>
            <label className="block text-1xl font-poppins text-gray-800 mb-1">
              Consultation Fee*
            </label>
            <input
              type="text"
              name="consultationFee"
              value={formData.consultationFee}
              onChange={handleChange}
              readOnly={isReadOnly}
              className="w-full h-12 p-2 rounded-lg border text-sm"
            />
            {errors.consultationFee && (
              <p className="text-red-600 text-sm mt-1">
                {errors.consultationFee}
              </p>
            )}
          </div>

          {/* Languages Spoken */}
          <div>
            <label className="block text-1xl font-poppins text-gray-800 mb-1">
              Languages Spoken*
            </label>
            <Select
              isMulti
              name="languages"
              options={languagesList}
              className="w-full text-sm"
              classNamePrefix="select"
              value={formData.languages}
              onChange={(selected) =>
                setFormData({ ...formData, languages: selected })
              }
              isDisabled={isReadOnly}
              placeholder="Select languages..."
            />
            {errors.languages && (
              <p className="text-red-600 text-sm mt-1">{errors.languages}</p>
            )}
          </div>

          {/* Certifications (BLS/ACLS, etc.) */}
          <div>
            <label className="block text-1xl font-poppins text-gray-800 mb-1">
              Certifications (BLS/ACLS, etc.)*
            </label>
            {!isReadOnly && (
              <input
                type="file"
                name="certifications"
                accept=".png,.jpg,.jpeg,.pdf"
                onChange={handleChange}
                readOnly={isReadOnly}
                className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[#7E4363] file:text-white hover:file:bg-[#9b5778]"
              />
            )}

            {/* Certifications list */}
            <div className="mt-2 space-y-1">
              {formData.certifications &&
                Array.from(formData.certifications).map((file, index) => {
                  const fileName =
                    typeof file === "string"
                      ? file.split("/").pop()
                      : file.name;
                  return (
                    <div
                      key={index}
                      className="flex items-center justify-between bg-gray-50 p-2 rounded-md"
                    >
                      <span
                        className="truncate text-sm text-gray-700"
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
                        {!isReadOnly && (
                          <button
                            type="button"
                            onClick={() => {
                              const updatedFiles = Array.from(
                                formData.certifications,
                              ).filter((_, i) => i !== index);
                              setFormData((prev) => ({
                                ...prev,
                                certifications: updatedFiles,
                              }));
                            }}
                            className="text-red-500 hover:text-red-700 text-sm"
                          >
                            <FaTrashAlt />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
            {errors.certifications && (
              <p className="text-red-600 text-sm mt-1">
                {errors.certifications}
              </p>
            )}
          </div>
        </div>

        {/* Work Experience */}
        <h2 className="text-4xl font-bold">Work Experience</h2>
        <div className="bg-[#F7DACD] p-10 rounded-xl grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Total Years of Experience */}
          <div>
            <label className="block text-1xl font-poppins text-gray-800 mb-1">
              Total Years of Experience
            </label>
            <input
              type="text"
              name="years"
              value={formData.years}
              onChange={handleChange}
              readOnly={isReadOnly}
              className="w-full h-12 p-2 rounded-lg border text-sm"
            />
          </div>

          {/* Previous Hospital / Organization */}
          <div>
            <label className="block text-1xl font-poppins text-gray-800 mb-1">
              Previous Hospital / Organization
            </label>
            <input
              type="text"
              name="previous"
              value={formData.previous}
              onChange={handleChange}
              readOnly={isReadOnly}
              className="w-full h-12 p-2 rounded-lg border text-sm"
            />
          </div>

          {/* Designation Held */}
          <div>
            <label className="block text-1xl font-poppins text-gray-800 mb-1">
              Designation Held
            </label>
            <input
              type="text"
              name="Designation"
              value={formData.Designation}
              onChange={handleChange}
              readOnly={isReadOnly}
              className="w-full h-12 p-2 rounded-lg border text-sm"
            />
          </div>

          {/* Duration */}
          <div>
            <label className="block text-1xl font-poppins text-gray-800 mb-1">
              Duration
            </label>
            <input
              type="text"
              name="Duration"
              value={formData.Duration}
              onChange={handleChange}
              readOnly={isReadOnly}
              className="w-full h-12 p-2 rounded-lg border text-sm"
            />
          </div>

          {/* Awards / Recognitions */}
          <div>
            <label className="block text-1xl font-poppins text-gray-800 mb-1">
              Awards / Recognitions
            </label>
            <input
              type="text"
              name="awards"
              value={formData.awards}
              onChange={handleChange}
              readOnly={isReadOnly}
              className="w-full h-12 p-2 rounded-lg border text-sm"
            />
          </div>

          {/* Upload Experience Certificate */}
          <div>
            <label className="block text-1xl font-poppins text-gray-800 mb-1">
              Upload Experience Certificate
            </label>
            {!isReadOnly && (
              <input
                type="file"
                name="experienceCertificate"
                accept=".png,.jpg,.jpeg,.pdf"
                onChange={handleChange}
                readOnly={isReadOnly}
                className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[#7E4363] file:text-white hover:file:bg-[#9b5778]"
              />
            )}
            {/* Uploaded Files */}
            <div className="mt-2 space-y-1">
              {formData.experienceCertificate &&
                Array.from(formData.experienceCertificate).map(
                  (file, index) => {
                    const fileName =
                      typeof file === "string"
                        ? file.split("/").pop()
                        : file.name;
                    return (
                      <div
                        key={index}
                        className="flex items-center justify-between bg-gray-50 p-2 rounded-md"
                      >
                        <span
                          className="truncate text-sm text-gray-700"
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
                          {!isReadOnly && (
                            <button
                              type="button"
                              onClick={() => {
                                const updatedFiles = Array.from(
                                  formData.experienceCertificate,
                                ).filter((_, i) => i !== index);
                                setFormData((prev) => ({
                                  ...prev,
                                  experienceCertificate: updatedFiles,
                                }));
                              }}
                              className="text-red-500 hover:text-red-700 text-sm"
                            >
                              <FaTrashAlt />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  },
                )}
            </div>
          </div>
        </div>

        {/* Availability */}
        <h2 className="text-4xl font-bold">Availability*</h2>
        <div className="bg-[#F7DACD] p-10 h-40 rounded-xl grid grid-cols-1 md:grid-cols-3 gap-4">
          <DaysDropdown
            label="Available Days"
            section="availableDays"
            show={showDays}
            setShow={setShowDays}
          />
          <DaysDropdown
            label="Teleconsultation Availability"
            section="teleconsultationDays"
            show={showTeleconsultation}
            setShow={setShowTeleconsultation}
          />
          <DaysDropdown
            label="On-Call Availability"
            section="onCallDays"
            show={showOnCall}
            setShow={setShowOnCall}
          />
        </div>

        {/* Submit */}
        {!isReadOnly && (
          <div className="flex justify-end mt-8 space-x-4 border-t border-[#7E4363]/20 pt-8">
            <button
              type="button"
              onClick={() => navigate("/doctors")}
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
              {submitting ? "SAVING..." : mode === "edit" ? "UPDATE" : "SUBMIT"}
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
