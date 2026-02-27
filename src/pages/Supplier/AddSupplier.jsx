import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaFileUpload, FaTrashAlt, FaEye, FaEyeSlash } from "react-icons/fa";
import Swal from "sweetalert2";

const AddSupplierForm = () => {
  const [formData, setFormData] = useState({
    companyname: "",
    phone: "",
    email: "",
    address: "",
    gst_number: "",
    license: null,
    description: "",
    contactPerson: "",
    website: "",
  });

  const [errors, setErrors] = useState({});
  const [showPopup, setShowPopup] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  // const supplier = location.state?.supplier || null;
  // const mode = location.state?.mode || "add";

  const { supplier, mode } = location.state || {};
  const disabled = mode === "view";

  const API_BASE = import.meta.env.VITE_API_BASE;
  const API_URL = `${API_BASE}/suppliers/`;

  const validateForm = () => {
    const newErrors = {};

    if (!formData.contactPerson) {
      newErrors.contactPerson = "Contact Person is required";
    }
    if (!formData.companyname) {
      newErrors.companyname = "Company Name is required";
    }
    if (!formData.address) {
      newErrors.address = "Address is required";
    }

    if (!formData.phone) {
      newErrors.phone = "Phone number is required";
    } else if (
      !/^\+?\d{0,4}?[-\s()]?\d{6,15}$/.test(formData.phone.replace(/\s+/g, ""))
    ) {
      newErrors.phone =
        "Enter a valid phone number (with optional +country code, spaces, or dashes)";
    }

    if (!formData.license) {
      newErrors.license = "License is required";
    }
    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Enter a valid email address";
    }

    if(formData.website){
      if(!/^https?:\/\//.test(formData.website)){
        newErrors.website = "Enter a valid website URL";
      }
    }
    return newErrors;
  };

  useEffect(() => {
    if (mode === "edit" || mode === "view" || (mode === "add" && supplier)) {
      setFormData({
        companyname: supplier.companyname,
        contactPerson: supplier.contactPerson,
        phone: supplier.phone,
        email: supplier.email,
        address: supplier.address,
        description: supplier.description,
        gst_number: supplier.gst_number,
        website: supplier.website,
        license: supplier.license,
        user_id: supplier.user_id,
        filePreview: supplier.license ? `${API_BASE}${supplier.license}` : null,
        fileType: supplier.license
          ? supplier.license.toLowerCase().endsWith(".pdf")
            ? "application/pdf"
            : "image/jpeg"
          : null,
      });
    }
  }, [mode, supplier]);

  const removeLicense = () => {
    if (disabled) return;
    setFormData((prev) => ({
      ...prev,
      license: null,
      filePreview: null,
      fileType: null,
    }));
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (files) {
      const file = files[0];

      setFormData((prev) => ({
        ...prev,
        [name]: file,
        filePreview: URL.createObjectURL(file),
        fileType: file.type,
      }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate form
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Please fill all the required fields",
      });
      setErrors(validationErrors);
      return;
    }

    const token = localStorage.getItem("token");

    // 1️⃣ UPLOAD FILE FIRST IF NEW
    let licensePath = formData.license;
    if (formData.license instanceof File) {
      const uploadFd = new FormData();
      uploadFd.append("file", formData.license);
      try {
        const uploadRes = await fetch(
          `${API_BASE}/patients/upload/?category=suppliers/document`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            body: uploadFd,
          },
        );
        if (!uploadRes.ok) throw new Error("File upload failed");
        const uploadData = await uploadRes.json();
        licensePath = uploadData.file_path;
      } catch (err) {
        console.error("Upload error:", err);
        Swal.fire("Error", "Failed to upload document", "error");
        return;
      }
    }

    const url =
      mode === "edit"
        ? `${API_BASE}/suppliers/${supplier.id}`
        : `${API_BASE}/suppliers/`;

    const method = mode === "edit" ? "PUT" : "POST";

    // Create FormData for multipart/form-data
    const formDataToSend = new FormData();
    formDataToSend.append("companyname", formData.companyname || "");
    formDataToSend.append("contactPerson", formData.contactPerson || "");
    formDataToSend.append("phone", formData.phone || "");
    formDataToSend.append("email", formData.email || "");
    formDataToSend.append("address", formData.address || "");
    formDataToSend.append("gst_number", formData.gst_number || "");
    formDataToSend.append("description", formData.description || "");
    formDataToSend.append("website", formData.website || "");

    // Only append user_id for new suppliers
    if (mode !== "edit") {
      const userId = localStorage.getItem("user_id") || "1";
      formDataToSend.append("user_id", userId);
    }

    // Append license as string path
    if (licensePath) {
      formDataToSend.append("license", licensePath);
    }

    try {
      const res = await fetch(url, {
        method: method,
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formDataToSend,
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.detail || "Failed to save supplier");
      }

      Swal.fire({
        icon: "success",
        title: "Success",
        text: mode === "edit" ? "Supplier updated!" : "Supplier created!",
      });
      navigate("/SupplierTable");
    } catch (err) {
      console.error("Error:", err);
      Swal.fire("Error", err.message, "error");
    }
  };

  // Handle cancel
  const handleCancel = () => {
    setFormData({
      companyname: "",
      phone: "",
      email: "",
      address: "",
      gst_number: "",
      description: "",
      contactPerson: "",
      license: null,
      website: "",
    });
    setErrors({});
  };

  return (
    <div className="p-6 max-w-8xl mx-auto">
      <h2 className="text-3xl font-bold mb-6">
        {mode === "view"
          ? "View Supplier"
          : supplier
            ? "Edit Supplier"
            : "Add New Supplier"}
      </h2>

      <form
        onSubmit={handleSubmit}
        className="bg-[#F7DACD] p-4 sm:p-8 rounded-xl shadow-inner space-y-8"
      >
        {/* Updated Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col gap-6">
            {/* Contact Person */}
            <div>
              <label className="block font-medium">Contact Person*</label>
              <input
                type="text"
                name="contactPerson"
                value={formData["contactPerson"]}
                readOnly={disabled}
                onChange={handleChange}
                className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
              />
              {errors["contactPerson"] && (
                <p className="text-red-500 text-sm">
                  {errors["contactPerson"]}
                </p>
              )}
            </div>

            {/* Company Name */}
            <div>
              <label className="block font-medium">Company Name*</label>
              <input
                type="text"
                name="companyname"
                value={formData["companyname"]}
                onChange={handleChange}
                readOnly={disabled}
                className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
              />
              {errors["companyname"] && (
                <p className="text-red-500 text-sm">{errors["companyname"]}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block font-medium">Company Description</label>
            <textarea
              name="description"
              value={formData["description"]}
              onChange={handleChange}
              readOnly={disabled}
              rows="4"
              className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none h-full"
            ></textarea>
          </div>
        </div>

        {/* Row 2 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Contact Number */}
          <div>
            <label className="block font-medium">Contact Number*</label>
            <input
              type="text"
              name="phone"
              value={formData["phone"]}
              onChange={handleChange}
              readOnly={disabled}
              className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
            />
            {errors["phone"] && (
              <p className="text-red-500 text-sm">{errors["phone"]}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="block font-medium">Email*</label>
            <input
              type="email"
              name="email"
              value={formData["email"]}
              onChange={handleChange}
              readOnly={disabled}
              className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
            />
            {errors["email"] && (
              <p className="text-red-500 text-sm">{errors["email"]}</p>
            )}
          </div>

          {/* Website */}
          <div>
            <label className="block font-medium">Website</label>
            <input
              type="text"
              name="website"
              value={formData["website"]}
              onChange={handleChange}
              readOnly={disabled}
              className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
            />
            {errors["website"] && (
              <p className="text-red-500 text-sm">{errors["website"]}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col gap-6">
            <div>
              <label className="block font-medium">GST Number</label>
              <input
                type="text"
                name="gst_number"
                value={formData["gst_number"]}
                onChange={handleChange}
                readOnly={disabled}
                className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
              />
            </div>

            <div>
              <label className="block font-medium mb-1">
                Upload Documents*
              </label>

              {!disabled && (
                <div className="relative">
                  <input
                    type="file"
                    disabled={disabled}
                    name="license"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleChange}
                    className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[#7E4363] file:text-white hover:file:bg-[#9b5778]"
                  />
                </div>
              )}

              {/* Show Uploaded File like AddUser */}
              {formData.license && (
                <ul className="mt-2 space-y-1">
                  {(() => {
                    const file = formData.license;
                    const fileName =
                      typeof file === "string"
                        ? file.split("/").pop()
                        : file.name;
                    return (
                      <li className="flex justify-between items-center text-sm bg-white px-3 py-1 rounded-lg border border-gray-200 shadow-sm">
                        <span
                          className="truncate max-w-[200px]"
                          title={fileName}
                        >
                          {fileName}
                        </span>
                        <div className="flex items-center gap-2">
                          {typeof file === "string" ? (
                            <a
                              href={`${API_BASE}${file.startsWith("/") ? "" : "/"}${file}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:text-blue-800 text-xs font-semibold"
                            >
                              View
                            </a>
                          ) : (
                            formData.filePreview && (
                              <a
                                href={formData.filePreview}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:text-blue-800 text-xs font-semibold"
                              >
                                Preview
                              </a>
                            )
                          )}
                          {!disabled && (
                            <FaTrashAlt
                              className="text-red-500 cursor-pointer hover:text-red-700 transition-colors"
                              onClick={removeLicense}
                            />
                          )}
                        </div>
                      </li>
                    );
                  })()}
                </ul>
              )}
              {errors["license"] && (
                <p className="text-red-500 text-sm mt-1">{errors["license"]}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block font-medium">Business Address*</label>
            <textarea
              name="address"
              value={formData["address"]}
              onChange={handleChange}
              readOnly={disabled}
              className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none h-full"
              rows="4"
            />
            {errors["address"] && (
              <p className="text-red-500 text-sm">{errors["address"]}</p>
            )}
          </div>
        </div>
      </form>

      {/* Centered Submit and Cancel buttons in 2 lines */}
      {mode !== "view" && (
        <div className="flex flex-col items-center gap-4 mt-6">
          <button
            type="submit"
            onClick={handleSubmit}
            className="px-8 py-2.5 bg-[#7E4363] text-white rounded-lg transition hover:bg-[#6a3553] shadow-md font-semibold min-w-[200px]"
          >
            {mode === "edit" ? "UPDATE" : "SUBMIT"}
          </button>
          <button
            type="button"
            onClick={handleCancel}
            className="px-8 py-2.5 bg-[#7E4363] text-white rounded-lg transition hover:bg-[#6a3553] shadow-md font-semibold min-w-[200px]"
          >
            CANCEL
          </button>
        </div>
      )}

      {/* Popup */}
      {showPopup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 relative flex flex-col items-center">
            <img
              src="https://cdn-icons-png.flaticon.com/512/845/845646.png"
              alt="Success"
              className="w-40 h-40 mb-4"
            />
            <p className="text-xl font-semibold mb-4">
              Supplier Added Successfully!
            </p>
            <button
              onClick={() => setShowPopup(false)}
              className="bg-green-500 text-white px-6 py-2 rounded-lg font-semibold  transition"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddSupplierForm;
