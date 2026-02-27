import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";

const ViewPrescription = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const API_BASE = import.meta.env.VITE_API_BASE;

  const [formData, setFormData] = useState({
    prescriptionId: id,
    patientName: "",
    date: "",
    doctor: "",
    status: "Unpaid",
    medicines: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true);
        // Using the same endpoint as pharmacy bill for consistency
        const res = await axios.get(
          `${API_BASE}/api/pharmacy/consultation-details/${id}`,
        );
        const data = res.data;

        setFormData({
          prescriptionId: id,
          patientName: data.patient_name || "",
          date: data.followup_date || new Date().toISOString().split("T")[0],
          doctor: data.doctor_name || "",
          status: data.status || "Unpaid",
          medicines: data.medicines || [],
        });
      } catch (err) {
        console.error("Failed to fetch prescription details:", err);
        Swal.fire("Error", "Failed to load prescription details", "error");
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchDetails();
  }, [id, API_BASE]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    // In a real app, you'd have a PUT endpoint here
    Swal.fire(
      "Note",
      "Saving functionality is being standardized. Please use the Billing section for payments.",
      "info",
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#7E4363]"></div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto font-poppins">
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>
        <h1 className="text-3xl font-bold text-gray-800">
          Prescription Details
        </h1>
      </div>

      <div className="grid md:grid-cols-2 gap-8 mb-8">
        <div className="space-y-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold text-[#7E4363] border-b pb-2">
            Patient Information
          </h2>
          <div className="grid grid-cols-2 gap-2">
            <span className="text-gray-500">ID:</span>
            <span className="font-semibold">#{formData.prescriptionId}</span>
            <span className="text-gray-500">Name:</span>
            <span className="font-semibold">{formData.patientName}</span>
            <span className="text-gray-500">Doctor:</span>
            <span className="font-semibold">{formData.doctor || "N/A"}</span>
          </div>
        </div>

        <div className="space-y-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold text-[#7E4363] border-b pb-2">
            Status & Date
          </h2>
          <div className="grid grid-cols-2 gap-2">
            <span className="text-gray-500">Date:</span>
            <span className="font-semibold">{formData.date}</span>
            <span className="text-gray-500">Payment:</span>
            <span
              className={`font-bold ${formData.status === "Paid" ? "text-green-600" : "text-red-500"}`}
            >
              {formData.status}
            </span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-[#7E4363] p-4 text-white font-bold">
          Prescribed Medicines
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-sm uppercase tracking-wider">
                <th className="px-6 py-4 font-semibold">Medicine</th>
                <th className="px-6 py-4 font-semibold">Dosage</th>
                <th className="px-6 py-4 font-semibold">Frequency</th>
                <th className="px-6 py-4 font-semibold">Duration</th>
                <th className="px-6 py-4 font-semibold">Quantity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {formData.medicines.length > 0 ? (
                formData.medicines.map((med, idx) => (
                  <tr key={idx} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-800">
                      {med.item_name || med.name}
                    </td>
                    <td className="px-6 py-4">{med.dosage || "-"}</td>
                    <td className="px-6 py-4">{med.frequency || "-"}</td>
                    <td className="px-6 py-4">{med.duration || "-"}</td>
                    <td className="px-6 py-4 font-semibold text-[#7E4363]">
                      {med.quantity || "-"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="5"
                    className="px-6 py-8 text-center text-gray-500 italic"
                  >
                    No medicines found in this prescription.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex justify-end gap-4 mt-8">
        <button
          onClick={() => navigate(-1)}
          className="px-8 py-2.5 rounded-full border border-gray-300 text-gray-700 hover:bg-gray-50 transition-all font-semibold"
        >
          Back
        </button>
        <button
          onClick={() =>
            navigate("/pharmacyBill", {
              state: {
                id: id,
                patient: formData.patientName,
                date: formData.date,
              },
            })
          }
          className="px-8 py-2.5 rounded-full bg-[#7E4363] text-white hover:bg-[#6a3553] transition-all font-semibold shadow-lg"
        >
          Proceed to Billing
        </button>
      </div>
    </div>
  );
};

export default ViewPrescription;
