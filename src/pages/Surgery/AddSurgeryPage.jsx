import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Swal from "sweetalert2";

export default function AddSurgery() {
  const API_BASE = import.meta.env.VITE_API_BASE;
  const navigate = useNavigate();
  const location = useLocation();

  const [showFileUpload, setShowFileUpload] = useState(false);
  const { surgery, mode } = location.state || {};
  const disabled = mode === "view";

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    singleEye: "",
    bothEye: "",
    remarks: "",
  });

  // Prefill data when editing
  useEffect(() => {
    if ((mode === "edit" || mode === "view") && surgery) {
      setFormData({
        name: surgery.name ?? "",
        description: surgery.description ?? "",
        singleEye: surgery.singleEye ?? "",
        bothEye: surgery.bothEye ?? "",
        remarks: surgery.remarks ?? "",
      });
    }
  }, [mode, surgery]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleDocumentUpload = (e) => {
    const file = e.target.files[0];
    setFormData({ ...formData, document: file });
  };

  // Save / Update
  const handleSave = async () => {
    const required = ["name", "description"];
    for (let field of required) {
      if (!formData[field]) {
        Swal.fire(
          "Validation Error",
          "Please fill all required fields!",
          "error",
        );
        return;
      }
    }

    const formDataToSend = new FormData();
    Object.keys(formData).forEach((key) => {
      if (key === "document") {
        if (formData.document)
          formDataToSend.append("document", formData.document);
      } else {
        formDataToSend.append(key, formData[key]);
      }
    });

    try {
      const url =
        mode === "edit"
          ? `${API_BASE}/surgeries/${surgery.id}`
          : `${API_BASE}/surgeries/`;

      const method = mode === "edit" ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        body: formDataToSend,
      });

      if (!res.ok) throw new Error("Failed to save procedure");

      Swal.fire({
        icon: "success",
        title: "Success",
        text:
          mode === "edit"
            ? "Procedure updated successfully!"
            : "Procedure added successfully!",
      });

      navigate("/surgery");
    } catch (err) {
      console.error(err);
      alert("Error saving procedure!");
      Swal.fire("Error", "Error saving procedure!", "error");
    }
  };

  const handleCancel = () => navigate("/surgery");

  return (
    <div className="max-w-8xl mx-auto p-8 mt-10">
      <h2 className="text-3xl font-bold mb-6">
        {mode === "view"
          ? "View Procedure"
          : surgery
            ? "Edit Procedure"
            : "Add New Procedure"}
      </h2>

      <div className="bg-[#F7DACD] p-4 sm:p-8 rounded-xl shadow-inner grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
        <div>
          <p>Procedure Name*</p>
          <input
            name="name"
            value={formData.name}
            onChange={handleChange}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
            readOnly={disabled}
          />
        </div>

        <div>
          <p>Description*</p>
          <input
            name="description"
            value={formData.description}
            onChange={handleChange}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
            readOnly={disabled}
          />
        </div>

        <div>
          <p>Price for single eye</p>
          <input
            name="singleEye"
            value={formData.singleEye}
            onChange={handleChange}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
            readOnly={disabled}
          />
        </div>

        <div>
          <p>Price for both eye</p>
          <input
            name="bothEye"
            value={formData.bothEye}
            onChange={handleChange}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
            readOnly={disabled}
          />
        </div>

        <div className="md:col-span-2">
          <p>Remarks</p>
          <input
            name="remarks"
            value={formData.remarks}
            onChange={handleChange}
            className="w-full h-24 p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
            readOnly={disabled}
          />
        </div>
      </div>

      {mode !== "view" && (
        <div className="flex gap-4 mt-6">
          <button
            className="px-8 py-2.5 bg-[#7E4363] text-white rounded-lg transition hover:bg-[#6a3553] shadow-md font-semibold"
            onClick={handleSave}
          >
            {surgery ? "UPDATE" : "SUBMIT"}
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
