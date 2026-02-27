import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";

const AddMedicines = () => {
  const API_BASE = import.meta.env.VITE_API_BASE;
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const loadMedicines = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${API_BASE}/medicines/`);
        if (isMounted) {
          setMedicines(Array.isArray(res.data) ? res.data : []);
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          setError("Failed to load medicines from inventory");
          Swal.fire("Error", "Failed to load medicines", "error");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    loadMedicines();
    return () => (isMounted = false);
  }, [API_BASE]);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#7E4363]"></div>
      </div>
    );
  }

  return (
    <div className="p-2 sm:p-6 font-poppins">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Available Medicines
        </h1>
        <div className="bg-[#7E4363]/10 text-[#7E4363] px-4 py-1 rounded-full text-sm font-bold">
          {medicines.length} Types in Stock
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="hidden md:grid grid-cols-7 gap-4 bg-[#7E4363] p-4 text-sm font-bold text-white uppercase tracking-wider">
          <div>Medicine Name</div>
          <div>Brand / Mfg</div>
          <div>Quantity</div>
          <div>Unit Price</div>
          <div>Expiry</div>
          <div>Category</div>
          <div className="text-right">Action</div>
        </div>

        <div className="divide-y divide-gray-100">
          {medicines.length > 0 ? (
            medicines.map((med) => (
              <div
                key={med.id}
                className="grid grid-cols-2 md:grid-cols-7 gap-4 p-4 text-sm text-gray-700 items-center hover:bg-gray-50 transition-colors"
              >
                <div className="col-span-2 md:col-span-1 font-bold text-[#7E4363]">
                  {med.name}
                </div>
                <div className="text-gray-500">
                  {med.manufacturer || med.brand || "-"}
                </div>
                <div className="font-semibold">{med.quantity || "0"}</div>
                <div className="font-medium text-green-600">
                  {med.unitPrice ? `₹${med.unitPrice}` : "-"}
                </div>
                <div className="text-gray-500">{med.expireddate || "-"}</div>
                <div>
                  <span className="bg-gray-100 px-2 py-0.5 rounded text-[10px] font-bold uppercase">
                    {med.category || "General"}
                  </span>
                </div>
                <div className="flex justify-end">
                  <button
                    onClick={() =>
                      Swal.fire({
                        title: "Add to Stock?",
                        text: "This would normally open a form to update inventory.",
                        icon: "question",
                        confirmButtonColor: "#7E4363",
                      })
                    }
                    className="bg-[#7E4363] text-white py-1.5 px-6 rounded-full text-xs font-bold hover:bg-[#6a3553] transition shadow-sm"
                  >
                    SELECT
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="p-20 text-center text-gray-500 italic">
              No medicines found in the system.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AddMedicines;
