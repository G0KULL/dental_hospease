import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

const ViewUnpaid = () => {
  const [unpaidBills, setUnpaidBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const API_BASE = import.meta.env.VITE_API_BASE;

  useEffect(() => {
    const fetchUnpaid = async () => {
      try {
        setLoading(true);
        // Fetch bills and prescriptions to find unpaid ones
        const [presRes, billsRes] = await Promise.all([
          axios.get(`${API_BASE}/api/pharmacy/prescriptions`),
          axios.get(`${API_BASE}/bills/`),
        ]);

        const pres = Array.isArray(presRes.data) ? presRes.data : [];
        const bills = Array.isArray(billsRes.data) ? billsRes.data : [];

        // Filter for pharmacy bills with status UNPAID
        const unpaidPharmacyBills = bills.filter(
          (b) =>
            (b.created_from || "").toLowerCase() === "pharmacy" &&
            (b.status || "").toUpperCase() === "UNPAID",
        );

        // Map them back to patient info from prescriptions if available
        const merged = unpaidPharmacyBills.map((bill) => {
          const pInfo = pres.find((p) => p.id === bill.reference_id) || {};
          return {
            id: bill.reference_id,
            patient: pInfo.patient || bill.patient_name || "Unknown",
            doctor: pInfo.doctor || "N/A",
            date: bill.date || bill.bill_date || "N/A",
            status: "UNPAID",
            billId: bill.bill_id,
          };
        });

        setUnpaidBills(merged);
      } catch (err) {
        console.error("Failed to fetch unpaid pharmacy bills:", err);
        Swal.fire("Error", "Failed to load unpaid bills", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchUnpaid();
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
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">
          Unpaid Pharmacy Bills
        </h1>
        <button
          onClick={() => navigate("/pharmacy")}
          className="text-[#7E4363] font-semibold hover:underline"
        >
          &larr; Back to Pharmacy
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="grid grid-cols-6 gap-4 bg-[#7E4363] p-4 text-sm font-semibold text-white">
          <div>Ref ID</div>
          <div>Patient</div>
          <div>Doctor</div>
          <div>Date</div>
          <div>Status</div>
          <div className="text-right">Action</div>
        </div>

        {unpaidBills.length > 0 ? (
          unpaidBills.map((bill) => (
            <div
              key={bill.billId}
              className="grid grid-cols-6 gap-4 p-4 border-b border-gray-100 text-sm text-gray-700 items-center hover:bg-gray-50 transition-colors"
            >
              <div className="font-medium">#{bill.id}</div>
              <div className="font-bold">{bill.patient}</div>
              <div className="text-gray-600">{bill.doctor}</div>
              <div className="text-gray-500">{bill.date}</div>
              <div>
                <span className="px-3 py-1 rounded-full bg-red-100 text-red-600 text-xs font-bold">
                  {bill.status}
                </span>
              </div>
              <div className="text-right">
                <button
                  onClick={() =>
                    navigate("/pharmacyBill", {
                      state: {
                        id: bill.id,
                        patient: bill.patient,
                        date: bill.date,
                      },
                    })
                  }
                  className="bg-[#7E4363] text-white py-1.5 px-6 rounded-full text-sm font-semibold hover:bg-[#6a3553] shadow-sm transition-all"
                >
                  Collect Payment
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="p-12 text-center text-gray-500 italic">
            No unpaid pharmacy bills found.
          </div>
        )}
      </div>
    </div>
  );
};

export default ViewUnpaid;
