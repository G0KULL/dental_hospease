import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FaTrashAlt } from "react-icons/fa";
import Swal from "sweetalert2";

export default function AddMedicine() {
  const API_BASE = import.meta.env.VITE_API_BASE;
  const navigate = useNavigate();
  const location = useLocation();
  const editingMedicine = location.state?.medicine || null;
  const mode = location.state?.mode || "create"; // "create", "edit", or "view"
  const isViewMode = mode === "view";

  const categories = ["Tablet", "Drop", "Ointment", "Injection", "Antibiotic"];

  const [showFileUpload, setShowFileUpload] = useState(false);

  const [formData, setFormData] = useState({
    companyName: "",
    name: "",
    genericname: "",
    entrydate: "",
    expireddate: "",
    category: "",
    description: "",
    strength: "",
    dosage: "",
    manufacturer: "",
    chemical: "",
    remarks: "",
    document: null, // file object only if user uploads
  });

  // Prefill data when editing
  useEffect(() => {
    if (editingMedicine) {
      setFormData({
        companyName: editingMedicine.companyName || "",
        name: editingMedicine.name || "",
        genericname: editingMedicine.genericname || "",
        entrydate: editingMedicine.entrydate || "",
        expireddate: editingMedicine.expireddate || "",
        category: editingMedicine.category || "",
        description: editingMedicine.description || "",
        strength: editingMedicine.strength || "",
        dosage: editingMedicine.dosage || "",
        manufacturer: editingMedicine.manufacturer || "",
        chemical: editingMedicine.chemical || "",
        remarks: editingMedicine.remarks || "",
        document: editingMedicine.document || null, // initialize with existing document URL
      });
    }
  }, [editingMedicine]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleDocumentUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData((prev) => ({ ...prev, document: file }));
    }
  };

  const removeDocument = () => {
    if (isViewMode) return;
    setFormData((prev) => ({ ...prev, document: null }));
    setShowFileUpload(true);
  };

  // Save / Update
  const handleSave = async () => {
    const required = [
      "name",
      "genericname",
      "entrydate",
      "expireddate",
      "category",
      "strength",
      "dosage",
      "manufacturer",
    ];
    for (let field of required) {
      if (!formData[field]) {
        Swal.fire("Warning", "Please fill all required fields!", "warning");
        return;
      }
    }

    const token = localStorage.getItem("token");

    // 1️⃣ UPLOAD DOCUMENT FIRST IF NEW
    let documentPath = formData.document;
    if (formData.document instanceof File) {
      const uploadFd = new FormData();
      uploadFd.append("file", formData.document);
      try {
        const uploadRes = await fetch(
          `${API_BASE}/patients/upload/?category=medicines/document`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            body: uploadFd,
          },
        );
        if (!uploadRes.ok) throw new Error("Document upload failed");
        const uploadData = await uploadRes.json();
        documentPath = uploadData.file_path;
      } catch (err) {
        console.error("Upload error:", err);
        alert("Failed to upload document");
        return;
      }
    }

    const formDataToSend = new FormData();
    Object.keys(formData).forEach((key) => {
      if (key === "document") {
        if (documentPath) formDataToSend.append("document", documentPath);
      } else {
        formDataToSend.append(key, formData[key]);
      }
    });

    try {
      const url = editingMedicine
        ? `${API_BASE}/medicines/${editingMedicine.id}`
        : `${API_BASE}/medicines/`;

      const method = editingMedicine ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        body: formDataToSend,
      });

      if (!res.ok) throw new Error("Failed to save medicine");

      Swal.fire(
        "Success",
        editingMedicine
          ? "Medicine updated successfully!"
          : "Medicine added successfully!",
        "success",
      );
      navigate("/MedicinePage");
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Error saving medicine!", "error");
    }
  };

  const handleCancel = () => navigate("/MedicinePage");

  return (
    <div className="max-w-8xl mx-auto p-8 mt-10">
      <h2 className="text-3xl font-bold mb-6">
        {mode === "view"
          ? "View Medicine"
          : editingMedicine
            ? "Edit Medicine"
            : "Add New Medicine"}
      </h2>

      <div className="bg-[#F7DACD] p-4 sm:p-8 rounded-xl shadow-inner grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
        <div>
          <p>Medicine Name*</p>
          <input
            name="name"
            value={formData.name}
            onChange={handleChange}
            readOnly={isViewMode}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none disabled:bg-gray-100 disabled:cursor-not-allowed"
          />
        </div>

        <div>
          <p>Generic Name*</p>
          <input
            name="genericname"
            value={formData.genericname}
            onChange={handleChange}
            readOnly={isViewMode}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none disabled:bg-gray-100 disabled:cursor-not-allowed"
          />
        </div>
        <div>
          <p>Entry Date*</p>
          <input
            type="date"
            name="entrydate"
            value={formData.entrydate}
            onChange={handleChange}
            readOnly={isViewMode}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none disabled:bg-gray-100 disabled:cursor-not-allowed"
          />
        </div>

        <div>
          <p>Expired Date*</p>
          <input
            type="date"
            name="expireddate"
            value={formData.expireddate}
            onChange={handleChange}
            readOnly={isViewMode}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none disabled:bg-gray-100 disabled:cursor-not-allowed"
          />
        </div>

        <div>
          <p>Category*</p>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            disabled={isViewMode}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none disabled:bg-gray-100 disabled:cursor-not-allowed"
          >
            <option value="">Select Category</option>
            {categories.map((cat, idx) => (
              <option key={idx} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <p>Strength*</p>
          <input
            name="strength"
            value={formData.strength}
            onChange={handleChange}
            readOnly={isViewMode}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none disabled:bg-gray-100 disabled:cursor-not-allowed"
          />
        </div>

        <div className="md:col-span-2">
          <p>Description</p>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            readOnly={isViewMode}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none h-24 disabled:bg-gray-100 disabled:cursor-not-allowed"
          />
        </div>

        <div>
          <p>Dosage*</p>
          <input
            name="dosage"
            value={formData.dosage}
            onChange={handleChange}
            readOnly={isViewMode}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none disabled:bg-gray-100 disabled:cursor-not-allowed"
          />
        </div>

        <div>
          <p>Manufacturer*</p>
          <input
            name="manufacturer"
            value={formData.manufacturer}
            onChange={handleChange}
            readOnly={isViewMode}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none disabled:bg-gray-100 disabled:cursor-not-allowed"
          />
        </div>

        <div>
          <p>Chemical</p>
          <input
            name="chemical"
            value={formData.chemical}
            onChange={handleChange}
            readOnly={isViewMode}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none disabled:bg-gray-100 disabled:cursor-not-allowed"
          />
        </div>

        {/* DOCUMENT HANDLING */}
        <div>
          <label className="block mb-1 font-medium">Document</label>
          {!isViewMode && (
            <input
              type="file"
              name="document"
              accept=".pdf,.doc,.docx,.jpg,.png"
              onChange={handleDocumentUpload}
              className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[#7E4363] file:text-white hover:file:bg-[#9b5778]"
            />
          )}
          {/* Show Uploaded Files */}
          {formData.document && (
            <ul className="mt-2 space-y-1">
              {(() => {
                const file = formData.document;
                const fileName =
                  typeof file === "string" ? file.split("/").pop() : file.name;
                return (
                  <li className="flex justify-between items-center text-sm bg-white px-3 py-1 rounded-lg">
                    <span className="truncate max-w-[200px]" title={fileName}>
                      {fileName}
                    </span>
                    <div className="flex items-center gap-2">
                      {typeof file === "string" && (
                        <a
                          href={
                            file.startsWith("http")
                              ? file
                              : `${API_BASE}/${file}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 text-xs font-semibold"
                        >
                          View
                        </a>
                      )}
                      {!isViewMode && (
                        <FaTrashAlt
                          className="text-red-500 cursor-pointer"
                          onClick={removeDocument}
                        />
                      )}
                    </div>
                  </li>
                );
              })()}
            </ul>
          )}
        </div>

        <div className="md:col-span-2">
          <p>Remarks</p>
          <input
            name="remarks"
            value={formData.remarks}
            onChange={handleChange}
            readOnly={isViewMode}
            className="w-full h-24 p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none disabled:bg-gray-100 disabled:cursor-not-allowed"
          />
        </div>
      </div>

      {!isViewMode && (
        <div className="flex gap-4 mt-6">
          <button
            className="px-8 py-2.5 bg-[#7E4363] text-white rounded-lg transition hover:bg-[#6a3553] shadow-md font-semibold"
            onClick={handleSave}
          >
            {editingMedicine ? "UPDATE" : "SUBMIT"}
          </button>
          <button
            className="px-8 py-2.5 bg-[#7E4363] text-white rounded-lg transition hover:bg-[#6a3553] shadow-md font-semibold"
            onClick={handleCancel}
          >
            CANCEL
          </button>
        </div>
      )}
    </div>
  );
}
