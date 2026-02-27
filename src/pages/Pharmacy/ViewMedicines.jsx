import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";

const ViewMedicines = () => {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const API_BASE = import.meta.env.VITE_API_BASE;

  useEffect(() => {
    const fetchMedicines = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${API_BASE}/medicines/`);
        setMedicines(Array.isArray(res.data) ? res.data : []);
        setError(null);
      } catch (err) {
        console.error("Failed to load medicines:", err);
        setError("Failed to load medicines");
        Swal.fire("Error", "Failed to load medicines", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchMedicines();
  }, [API_BASE]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#7E4363]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 bg-gray-100 font-poppins">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">View Medicines</h1>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
        {/* Table Header */}
        <div className="grid grid-cols-7 gap-4 bg-[#7E4363] p-4 text-sm font-semibold text-white">
          <div>Medicine Name</div>
          <div>Manufacturer</div>
          <div>Quantity</div>
          <div>Unit Price</div>
          <div>Expire Date</div>
          <div>Category</div>
          <div>Strength</div>
        </div>

        {/* Table Rows */}
        {medicines.length > 0 ? (
          medicines.map((med, index) => (
            <div
              key={med.id || index}
              className="grid grid-cols-7 gap-4 p-4 border-b border-gray-200 text-sm text-gray-700 items-center hover:bg-gray-50 transition-colors"
            >
              <div className="font-medium text-[#7E4363]">{med.name}</div>
              <div className="truncate">{med.manufacturer || "-"}</div>
              <div>{med.quantity ?? "-"}</div>
              <div>{med.unitPrice ? `₹${med.unitPrice}` : "-"}</div>
              <div>{med.expireddate || "-"}</div>
              <div>{med.category || "-"}</div>
              <div>{med.strength || "-"}</div>
            </div>
          ))
        ) : (
          <div className="p-8 text-center text-gray-500">
            No medicines found in inventory.
          </div>
        )}
      </div>
    </div>
  );
};

export default ViewMedicines;
