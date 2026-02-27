// src/components/AddPatient.jsx
import React, { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useReactToPrint } from "react-to-print";
import Swal from "sweetalert2";

export default function AddPatient() {
  const location = useLocation();
  const navigate = useNavigate();
  const { patient, mode } = location.state || {};
  const isView = mode === "view";
  const isEdit = mode === "edit";

  const [companies, setCompanies] = useState([]);
  const readOnly = mode === "view";

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Previous visits state
  const [previousVisits, setPreviousVisits] = useState([]);
  const [loadingVisits, setLoadingVisits] = useState(false);
  const [selectedConsultation, setSelectedConsultation] = useState(null);
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    gender: "",
    dob: "",
    age: "",
    bloodGroup: "",
    contactNumber: "",
    email: "",
    address: "",
    profilePhoto: null,
    emergencyContactNumber: "",
    emergencyContactPerson: "",
    knownAllergies: "",
    chronicIllnesses: "",
    pastMedicalHistory: "",
    currentMedications: "",
    familyDoctor: "",
    custom_id: "",
    aadhaar: "",
    city: "",
    state: "",
    pincode: "",
    company_id: "",
  });

  const [errors, setErrors] = useState({});

  const API_BASE = import.meta.env.VITE_API_BASE;
  const [profilePhoto, setProfilePhoto] = useState(null); // File | null

  const handlePhotoChange = (e) => {
  const file = e.target.files[0];
  if (file) {
    setProfilePhoto(file);
  }
};



  const resolveImageUrl = (path, isEditMode, selectedFile) => {
  // If editing and no new photo selected → show default icon
  if (isEditMode && !selectedFile && !path) {
    return "/user3.png";
  }

  // New image selected (preview)
  if (selectedFile instanceof File) {
    return URL.createObjectURL(selectedFile);
  }

  // Existing image from backend
  if (path?.startsWith("http") || path?.startsWith("data:")) {
    return path;
  }

  if (path) {
    const base = API_BASE.replace(/\/+$/, "");
    const cleanPath = path.replace(/^\/+/, "");
    return `${base}/${cleanPath}`;
  }

  // Fallback
  return "/user3.png";
};


  useEffect(() => {
    if (patient) {
      setFormData({
        fullName: patient.name || "",
        gender: patient.gender || "",
        dob: patient.dob || "",
        age: patient.age ? String(patient.age) : "",
        bloodGroup: patient.blood_group || "",
        contactNumber: patient.phone_number || "",
        email: patient.email_id || "",
        address: patient.address || "",
        familyDoctor: patient.reference_doctor || "",
        profilePhoto: patient.image || null,
        emergencyContactNumber: patient.e_contact || "",
        emergencyContactPerson: patient.e_person || "",
        knownAllergies: patient.allergies || "",
        chronicIllnesses: patient.c_illness || "",
        pastMedicalHistory: patient.med_history || "",
        currentMedications: patient.currentMedications || "",
        custom_id: patient.custom_id || "",
        aadhaar: patient.aadhaar || "",
        city: patient.city || "",
        state: patient.state || "",
        pincode: patient.pincode || "",
        company_id: patient.company_id ? String(patient.company_id) : "",
      });
    }
  }, [patient]);

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch(`${API_BASE}/companies/`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
        if (!response.ok) throw new Error("Failed to fetch companies");
        const data = await response.json();
        // Filter for active companies only
        const activeCompanies = (Array.isArray(data) ? data : []).filter(
          (c) => c.status === "ACTIVE",
        );
        setCompanies(activeCompanies);
      } catch (err) {
        console.error("Error fetching companies:", err);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Failed to load companies",
        });
      }
    };

    fetchCompanies();
  }, [API_BASE]);

  // Fetch previous visits when in view mode
  useEffect(() => {
    const fetchPreviousVisits = async () => {
      if (!isView || !patient?.id) return;

      setLoadingVisits(true);
      try {
        const token = localStorage.getItem("token");

        // Fetch all appointments for this patient
        const appointmentsRes = await fetch(`${API_BASE}/appointments/`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!appointmentsRes.ok)
          throw new Error("Failed to fetch appointments");
        const allAppointments = await appointmentsRes.json();

        // Filter appointments for this patient
        const patientAppointments = allAppointments.filter(
          (apt) => apt.patient_id === patient.id,
        );

        // Fetch all consultations
        const consultationsRes = await fetch(`${API_BASE}/consultations/`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!consultationsRes.ok)
          throw new Error("Failed to fetch consultations");
        const allConsultations = await consultationsRes.json();

        // Fetch all doctors
        const doctorsRes = await fetch(`${API_BASE}/doctors/`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        const doctors = doctorsRes.ok ? await doctorsRes.json() : [];
        const doctorMap = doctors.reduce((acc, doc) => {
          acc[doc.id] = doc.name;
          return acc;
        }, {});

        // Match appointments with consultations
        const visitsWithConsultations = patientAppointments
          .map((apt) => {
            const consultation = allConsultations.find(
              (cons) => cons.appointment_id === apt.id,
            );

            if (!consultation) return null;

            return {
              id: apt.id,
              registrationDate: apt.registrationDate || apt.created_at,
              visitDate: apt.visitDate,
              doctorName: doctorMap[apt.doctor_id] || "Unknown",
              consultation: consultation,
              appointment: apt,
            };
          })
          .filter(Boolean)
          .sort((a, b) => new Date(b.visitDate) - new Date(a.visitDate));

        setPreviousVisits(visitsWithConsultations);
      } catch (err) {
        console.error("Error fetching previous visits:", err);
      } finally {
        setLoadingVisits(false);
      }
    };

    fetchPreviousVisits();
  }, [isView, patient, API_BASE]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    // Handle file inputs
    if (files && files.length > 0) {
      setFormData((prev) => ({ ...prev, [name]: files[0] }));
      // Clear any previous error for this field
      setErrors((prev) => ({ ...prev, [name]: null }));
      return;
    }

    // Handle DOB input → calculate Age
    if (name === "dob") {
      let ageVal = "";
      if (value) {
        const dobDate = new Date(value);
        const now = new Date();
        let age = now.getFullYear() - dobDate.getFullYear();
        const m = now.getMonth() - dobDate.getMonth();
        if (m < 0 || (m === 0 && now.getDate() < dobDate.getDate())) age--;
        ageVal = age >= 0 ? String(age) : "";
      }
      setFormData((prev) => ({ ...prev, dob: value, age: ageVal }));
      setErrors((prev) => ({ ...prev, dob: null, age: null }));
      return;
    }

    // Handle Age input → calculate DOB
    if (name === "age") {
      const ageNum = parseInt(value, 10);
      if (!isNaN(ageNum) && ageNum >= 0 && ageNum <= 120) {
        const today = new Date();
        const dob = new Date(
          today.getFullYear() - ageNum,
          today.getMonth(),
          today.getDate(),
        );
        const dobFormatted = dob.toISOString().split("T")[0];
        setFormData((prev) => ({ ...prev, age: value, dob: dobFormatted }));
      } else {
        setFormData((prev) => ({ ...prev, age: value }));
      }
      setErrors((prev) => ({ ...prev, age: null }));
      return;
    }

    // Default input handling
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error for this field
    setErrors((prev) => ({ ...prev, [name]: null }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.fullName || formData.fullName.trim().length < 2) {
      newErrors.fullName =
        "Name is required and should be at least 2 characters.";
    }

    if (!formData.gender) {
      newErrors.gender = "Gender is required.";
    }

    if (!formData.company_id) {
      newErrors.company_id = "Company is required.";
    }

    if (!formData.dob) {
      newErrors.dob = "Date of birth is required.";
    }

    if (!formData.address) {
      newErrors.address = "Address is required.";
    }

    if (!formData.contactNumber) {
      newErrors.contactNumber = "Contact number is required.";
    } else if (!/^\d{10,15}$/.test(formData.contactNumber)) {
      newErrors.contactNumber = "Phone must be 10–15 digits.";
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    const validationErrors = validateForm();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      setLoading(false);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Please fix the validation errors above.",
      });
      return;
    }

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "No authentication token found. Please log in.",
        });
      }

      let uploadedPath = null;

      // Upload profile photo if it's a new file
      if (formData.profilePhoto instanceof File) {
        const uploadFd = new FormData();
        uploadFd.append("file", formData.profilePhoto);

        const uploadRes = await fetch(
          `${API_BASE}/patients/upload/?category=patients/profile`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            body: uploadFd,
          },
        );

        if (!uploadRes.ok) {
          const errorData = await uploadRes.json();
          throw new Error(errorData.detail || "Image upload failed");
        }

        const uploadJson = await uploadRes.json();
        uploadedPath = uploadJson.file_path || uploadJson.file;
      }

      // Prepare payload
      const payload = {
        name: formData.fullName.trim(),
        gender: formData.gender,
        dob: formData.dob,
        age: parseInt(formData.age, 10) || 0,
        blood_group: formData.bloodGroup || null,
        phone_number: formData.contactNumber,
        email_id: formData.email || null,
        address: formData.address || null,
        reference_doctor: formData.familyDoctor || null,
        allergies: formData.knownAllergies || null,
        c_illness: formData.chronicIllnesses || null,
        med_history: formData.pastMedicalHistory || null,
        e_contact: formData.emergencyContactNumber || null,
        e_person: formData.emergencyContactPerson || null,
        aadhaar: formData.aadhaar || null,
        city: formData.city || null,
        state: formData.state || null,
        currentMedications: formData.currentMedications || null,
        pincode: formData.pincode || null,
        company_id: parseInt(formData.company_id, 10),
      };

      // Add image path if uploaded
      if (uploadedPath) {
        payload.image = uploadedPath;
      }

      // Determine URL and method
      const url = isEdit
        ? `${API_BASE}/patients/${patient.id}`
        : `${API_BASE}/patients/`;
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || `Server error: ${res.status}`);
      }

      const data = await res.json();
      const successMsg = isEdit
        ? "Patient updated successfully!"
        : "Patient created successfully!";
      Swal.fire({
        icon: "success",
        title: "Success",
        text: successMsg,
      });

      // Redirect after success
      setTimeout(() => {
        navigate("/patients");
      }, 2000);
    } catch (err) {
      console.error("Submit error:", err);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: err.message || "Something went wrong. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleViewConsultation = (visit) => {
    setSelectedConsultation({
      consultation: visit.consultation,
      patient: patient,
      doctor: visit.doctorName,
      appointment: visit.appointment,
    });
    setShowSummaryModal(true);
  };

  return (
    <div className="p-6 space-y-8">
      <h2 className="text-3xl font-bold mb-6">
        {mode === "view"
          ? "View Patient"
          : patient
            ? "Edit Patient"
            : "Add New Patient"}
      </h2>
      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="bg-[#F7DACD] p-4 sm:p-8 rounded-xl shadow-inner grid grid-cols-1 md:grid-cols-4 gap-6">
          <div>
            <label className="block mb-1 font-medium">Company*</label>
            <select
              name="company_id"
              value={formData.company_id}
              onChange={handleChange}
              disabled={readOnly}
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
            >
              <option value="">Select Company</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {errors.company_id && (
              <p className="text-red-500 text-sm mt-1">{errors.company_id}</p>
            )}
          </div>

          <div>
            <label className="block mb-1 font-medium">Full Name*</label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              readOnly={isView}
              className="p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none w-full"
            />
            {errors.fullName && (
              <p className="text-red-600 text-sm mt-1">{errors.fullName}</p>
            )}
          </div>

          <div>
            <label className="block mb-1 font-medium">Gender*</label>
            <select
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              disabled={isView}
              className="p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none w-full"
            >
              <option value="">Select</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Others">Others</option>
            </select>
            {errors.gender && (
              <p className="text-red-600 text-sm mt-1">{errors.gender}</p>
            )}
          </div>

          {/* Profile Avatar (Top Right) */}
          <div className="flex flex-col items-center justify-center row-span-2">
            <div className="relative">
              <img
                src={resolveImageUrl(
    formData?.image,
    isEdit,
    profilePhoto
  )}
                alt="Profile"
                className="w-32 h-32 rounded-full object-cover border-4 border-[#7E4363] shadow-md"
              />

              {!isView && (
                <label className="absolute bottom-1 right-1 bg-[#7E4363] text-white p-2 rounded-full cursor-pointer hover:bg-[#6a3553]">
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

            <span className="mt-2 text-sm font-medium text-gray-700">
              Profile Photo
            </span>
          </div>

          <div>
            <label className="block mb-1 font-medium">Registration No.</label>
            <input
              type="text"
              name="custom_id"
              value={formData.custom_id}
              disabled
              className="p-2 rounded-lg border w-full bg-gray-200"
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">Blood Group</label>
            <input
              type="text"
              name="bloodGroup"
              value={formData.bloodGroup}
              onChange={handleChange}
              readOnly={isView}
              className="p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none w-full"
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">Age*</label>
            <input
              type="number"
              name="age"
              value={formData.age}
              onChange={handleChange}
              readOnly={isView}
              className="p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none w-full"
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">Date of Birth*</label>
            <input
              type="date"
              name="dob"
              value={formData.dob}
              onChange={handleChange}
              readOnly={isView}
              className="p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none w-full"
            />
            {errors.dob && (
              <p className="text-red-600 text-sm mt-1">{errors.dob}</p>
            )}
          </div>

          <div>
            <label className="block mb-1 font-medium">Contact Number*</label>
            <input
              type="text"
              name="contactNumber"
              value={formData.contactNumber}
              onChange={handleChange}
              readOnly={isView}
              className="p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none w-full"
            />
            {errors.contactNumber && (
              <p className="text-red-600 text-sm mt-1">
                {errors.contactNumber}
              </p>
            )}
          </div>

          <div>
            <label className="block mb-1 font-medium">Aadhaar</label>
            <input
              type="text"
              name="aadhaar"
              value={formData.aadhaar}
              onChange={handleChange}
              readOnly={isView}
              className="p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none w-full"
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              readOnly={isView}
              className="p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none w-full"
            />
            {errors.email && (
              <p className="text-red-600 text-sm mt-1">{errors.email}</p>
            )}
          </div>

          <div>
            <label className="block mb-1 font-medium">Address*</label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleChange}
              readOnly={isView}
              className="w-full h-20 p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none text-sm resize-none"
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">City</label>
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleChange}
              readOnly={isView}
              className="p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none w-full"
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">State</label>
            <input
              type="text"
              name="state"
              value={formData.state}
              onChange={handleChange}
              readOnly={isView}
              className="p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none w-full"
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">Pincode</label>
            <input
              type="text"
              name="pincode"
              value={formData.pincode}
              onChange={handleChange}
              readOnly={isView}
              className="p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none w-full"
            />
          </div>
        </div>

        <h2 className="text-4xl font-bold">Medical Information</h2>
        <div className="bg-[#F7DACD] p-4 sm:p-8 rounded-xl shadow-inner grid grid-cols-1 md:grid-cols-4 gap-6">
          <div>
            <label className="block mb-1 font-medium">Known Allergies</label>
            <input
              type="text"
              name="knownAllergies"
              value={formData.knownAllergies}
              onChange={handleChange}
              readOnly={isView}
              className="w-full h-10 p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none text-sm"
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">Chronic Illnesses</label>
            <input
              type="text"
              name="chronicIllnesses"
              value={formData.chronicIllnesses}
              onChange={handleChange}
              readOnly={isView}
              className="w-full h-10 p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none text-sm"
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">
              Past Medical History
            </label>
            <input
              type="text"
              name="pastMedicalHistory"
              value={formData.pastMedicalHistory}
              onChange={handleChange}
              readOnly={isView}
              className="w-full h-10 p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none text-sm"
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">
              Current Medications
            </label>
            <input
              type="text"
              name="currentMedications"
              value={formData.currentMedications}
              onChange={handleChange}
              readOnly={isView}
              className="w-full h-10 p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none text-sm"
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">
              Family Doctor / Referring Doctor
            </label>
            <input
              type="text"
              name="familyDoctor"
              value={formData.familyDoctor}
              onChange={handleChange}
              readOnly={isView}
              className="w-full h-10 p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none text-sm"
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">
              Emergency Contact No
            </label>
            <input
              type="text"
              name="emergencyContactNumber"
              value={formData.emergencyContactNumber}
              onChange={handleChange}
              readOnly={isView}
              className="w-full h-10 p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none text-sm"
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">
              Emergency Contact Person
            </label>
            <input
              type="text"
              name="emergencyContactPerson"
              value={formData.emergencyContactPerson}
              onChange={handleChange}
              readOnly={isView}
              className="w-full h-10 p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none text-sm"
            />
          </div>
        </div>

        <div className="flex flex-col items-center gap-4">
          {error && (
            <div className="w-full max-w-2xl p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 font-medium">{error}</p>
            </div>
          )}
          {success && (
            <div className="w-full max-w-2xl p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-green-700 font-medium">{success}</p>
            </div>
          )}
          {!isView && (
            <div className="flex flex-col items-center gap-4">
              <button
                type="submit"
                disabled={loading}
                className={`px-8 py-2.5 ${
                  loading ? "bg-gray-400 cursor-not-allowed" : "bg-[#7E4363]"
                } text-white rounded-lg transition hover:bg-[#6a3553] shadow-md font-semibold`}
              >
                {loading ? "SAVING..." : isEdit ? "UPDATE" : "SUBMIT"}
              </button>
              <button
                type="button"
                onClick={() => navigate("/patients")}
                disabled={loading}
                className="px-8 py-2.5 bg-[#7E4363] text-white rounded-lg transition hover:bg-[#6a3553] shadow-md font-semibold"
              >
                CANCEL
              </button>
            </div>
          )}
        </div>
      </form>

      {/* Previous Visit History - Only in View Mode */}
      {isView && (
        <div className="mt-8 space-y-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-800">
            Previous Visit History
          </h2>

          {loadingVisits ? (
            <div className="bg-white p-8 rounded-xl shadow text-center">
              <p className="text-gray-600">Loading previous visits...</p>
            </div>
          ) : previousVisits.length === 0 ? (
            <div className="bg-white p-8 rounded-xl shadow text-center">
              <p className="text-gray-600">
                No previous visits found for this patient.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px]">
                  <thead className="bg-[#7E4363] text-white">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-semibold">
                        Sl No
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold">
                        Registration Date
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold">
                        Visit Date
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold">
                        Doctor Name
                      </th>
                      <th className="px-4 py-3 text-center text-sm font-semibold">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {previousVisits.map((visit, index) => (
                      <tr
                        key={visit.id}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-4 py-3 text-sm text-gray-700">
                          {index + 1}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700">
                          {visit.registrationDate
                            ? new Date(
                                visit.registrationDate,
                              ).toLocaleDateString("en-GB")
                            : "-"}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700">
                          {visit.visitDate
                            ? new Date(visit.visitDate).toLocaleDateString(
                                "en-GB",
                              )
                            : "-"}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700">
                          {visit.doctorName}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            onClick={() => handleViewConsultation(visit)}
                            className="px-4 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors font-medium"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Consultation Summary Modal */}
      {showSummaryModal && selectedConsultation && (
        <ConsultationSummaryModal
          data={selectedConsultation}
          onClose={() => {
            setShowSummaryModal(false);
            setSelectedConsultation(null);
          }}
        />
      )}
    </div>
  );
}

// Consultation Summary Modal Component
const ConsultationSummaryModal = ({ data, onClose }) => {
  const componentRef = useRef();
  const handlePrint = useReactToPrint({
    contentRef: componentRef,
  });

  const { consultation, patient, doctor, appointment } = data;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white/95 backdrop-blur-md border-b border-gray-200 p-4 sm:p-6 z-10">
          <div className="flex justify-between items-center">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-800">
              Consultation Summary
            </h2>
            <div className="flex gap-2 sm:gap-3">
              <button
                onClick={handlePrint}
                className="px-3 sm:px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm sm:text-base font-medium"
              >
                Print
              </button>
              <button
                onClick={onClose}
                className="px-3 sm:px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors text-sm sm:text-base font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div ref={componentRef} className="p-4 sm:p-8">
          {/* Patient Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
            <div className="bg-gray-50 p-4 rounded-xl">
              <p className="text-xs text-gray-500 font-bold uppercase mb-1">
                Patient Name
              </p>
              <p className="text-base sm:text-lg font-bold text-gray-800">
                {patient.name || patient.fullName}
              </p>
            </div>
            <div className="bg-gray-50 p-4 rounded-xl">
              <p className="text-xs text-gray-500 font-bold uppercase mb-1">
                Doctor
              </p>
              <p className="text-base sm:text-lg font-bold text-blue-900">
                {doctor}
              </p>
            </div>
            <div className="bg-gray-50 p-4 rounded-xl">
              <p className="text-xs text-gray-500 font-bold uppercase mb-1">
                Visit Date
              </p>
              <p className="text-base sm:text-lg font-bold text-gray-800">
                {appointment.visitDate
                  ? new Date(appointment.visitDate).toLocaleDateString("en-GB")
                  : "-"}
              </p>
            </div>
            <div className="bg-gray-50 p-4 rounded-xl">
              <p className="text-xs text-gray-500 font-bold uppercase mb-1">
                MR Number
              </p>
              <p className="text-base sm:text-lg font-bold text-gray-800">
                {patient.custom_id || patient.id}
              </p>
            </div>
          </div>

          {/* Diagnosis */}
          {consultation.diagnosis && consultation.diagnosis.length > 0 && (
            <div className="mb-6">
              <h3 className="text-base sm:text-lg font-bold text-gray-700 mb-3">
                Diagnosis
              </h3>
              <div className="bg-blue-50 p-4 rounded-xl">
                <ul className="space-y-2">
                  {consultation.diagnosis.map((d, i) => (
                    <li key={i} className="flex gap-2 items-start">
                      <span className="text-blue-600 mt-1">•</span>
                      <span className="font-semibold text-gray-800 text-sm sm:text-base">
                        {d.condition}
                      </span>
                      <span className="text-xs bg-white px-2 py-0.5 rounded border text-gray-500">
                        {d.eye}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              {(consultation.dia_comments_le ||
                consultation.dia_comments_re) && (
                <div className="mt-3 p-3 bg-gray-50 rounded-xl text-sm">
                  {consultation.dia_comments_re && (
                    <div className="mb-1">
                      <strong>RE:</strong> {consultation.dia_comments_re}
                    </div>
                  )}
                  {consultation.dia_comments_le && (
                    <div>
                      <strong>LE:</strong> {consultation.dia_comments_le}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Medicines */}
          {consultation.medicines && consultation.medicines.length > 0 && (
            <div className="mb-6">
              <h3 className="text-base sm:text-lg font-bold text-gray-700 mb-3">
                Medications
              </h3>
              <div className="space-y-3">
                {consultation.medicines.map((m, i) => (
                  <div
                    key={i}
                    className="border-b border-gray-200 pb-3 last:border-0"
                  >
                    <p className="font-bold text-base sm:text-lg text-[#14416D]">
                      {m.medicine_name || m.item_name}
                    </p>
                    <div className="flex flex-wrap gap-2 sm:gap-4 text-xs sm:text-sm text-gray-600 mt-1">
                      <span className="bg-gray-100 px-2 py-0.5 rounded">
                        {m.dosage || "-"}
                      </span>
                      <span>{m.duration || "-"}</span>
                      <span className="text-blue-600 font-medium">
                        {m.instruction || m.route || "-"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Procedures */}
          {consultation.procedure && consultation.procedure.length > 0 && (
            <div className="mb-6">
              <h3 className="text-base sm:text-lg font-bold text-gray-700 mb-3">
                Procedures
              </h3>
              <div className="flex flex-wrap gap-2 sm:gap-3">
                {consultation.procedure.map((p, i) => (
                  <div
                    key={i}
                    className="px-3 sm:px-4 py-2 border border-blue-200 bg-blue-50 rounded-full flex items-center gap-2"
                  >
                    <span className="font-bold text-blue-900 text-sm sm:text-base">
                      {p.name}
                    </span>
                    <span className="text-xs bg-white text-blue-500 px-2 rounded-full border">
                      {p.eye}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Follow Up */}
          {consultation.followup_date && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <h3 className="text-base sm:text-lg font-bold text-gray-700 mb-3">
                Follow Up
              </h3>
              <div className="bg-rose-50 p-4 rounded-xl border border-rose-100">
                <p className="text-rose-900 font-bold text-lg sm:text-xl">
                  {new Date(consultation.followup_date).toLocaleDateString(
                    "en-GB",
                    {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    },
                  )}
                </p>
                <p className="text-rose-500 text-xs font-bold uppercase mt-1">
                  Expected Next Visit
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
