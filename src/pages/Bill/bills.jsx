import React, { useEffect, useState, useMemo } from "react";
import InvoiceModal from "../../components/InvoiceModal";

export default function Bills() {
  const API_BASE = import.meta.env.VITE_API_BASE;
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState("");
  const token = localStorage.getItem("token");

  const [patientData, setPatientData] = useState({}); // Stores { [billId]: { name, uhid } }
  const [selectedBill, setSelectedBill] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  const fetchBills = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/bills/`);
      if (!res.ok) throw new Error("Failed to load bills");
      const data = await res.json();
      setBills(data || []);
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBills();
  }, []);

  useEffect(() => {
    if (bills.length > 0) {
      fetchPatientDetails();
    }
  }, [bills]);

  const fetchPatientDetails = async () => {
    const details = {};
    for (const b of bills) {
      try {
        let name = "Unknown";
        let uhid = "-";

        if (b.created_from === "appointment") {
          const res = await fetch(
            `${API_BASE}/appointments/${b.reference_id}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );

          if (res.ok) {
            const data = await res.json();
            name = data.fullName || "Unknown";
            // For appointments, we might need to fetch the patient record to get the UHID
            // but let's see if patient_id is enough to fetch.
            if (data.patient_id) {
              const pRes = await fetch(
                `${API_BASE}/patients/${data.patient_id}`,
                {
                  headers: { Authorization: `Bearer ${token}` },
                },
              );
              if (pRes.ok) {
                const pData = await pRes.json();
                uhid = pData.custom_id || "-";
              }
            }
          }
        } else if (
          b.created_from === "opticals" ||
          b.created_from === "optical"
        ) {
          const res = await fetch(
            `${API_BASE}/optical_orders/${b.reference_id}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );

          if (res.ok) {
            const data = await res.json();
            name = data.patient?.name || data.order?.patient_name || "Unknown";
            uhid = data.patient?.custom_id || data.order?.uhid || "-";
          }
        } else if (b.created_from === "pharmacy") {
          const res = await fetch(
            `${API_BASE}/api/pharmacy/consultation-details/${b.reference_id}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );
          if (res.ok) {
            const data = await res.json();
            name = data.patient_name || "Unknown";
            uhid = data.uhid || "-";
          }
        }

        details[b.id] = { name, uhid };
      } catch (err) {
        console.error("Error fetching patient for bill", b.id, err);
        details[b.id] = { name: "Error", uhid: "-" };
      }
    }
    setPatientData(details);
  };

  const formatDate = (d) => {
    if (!d) return "";
    return new Date(d).toLocaleDateString();
  };

  /** 🔎 SEARCH LOGIC */
  const filteredBills = useMemo(() => {
    if (!search.trim()) return bills;

    const q = search.toLowerCase();

    return bills.filter((b) => {
      const pDetail = patientData[b.id] || {};
      let itemSummary = "";
      try {
        const items =
          typeof b.items === "string" ? JSON.parse(b.items) : b.items || [];
        itemSummary = items
          .map((i) => i.medicine || i.medicine_name || i.item_name || i.name)
          .join(", ");
      } catch (e) {
        itemSummary = "";
      }

      return [
        b.bill_id,
        b.created_from,
        b.payment_method,
        b.transaction_id,
        b.status,
        pDetail.name,
        pDetail.uhid,
        itemSummary,
      ]
        .filter(Boolean)
        .some((field) => field.toString().toLowerCase().includes(q));
    });
  }, [bills, search, patientData]);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Bills</h1>

      {loading && <div>Loading...</div>}
      {error && <div className="text-red-600">{error}</div>}

      {/* Search */}
      <div className="flex gap-4 mb-6">
        <input
          type="text"
          placeholder="Search by Bill ID, IP/OP, status, payment..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1); // reset to page 1 on search
          }}
          className="p-2 rounded-full w-1/2 border border-gray-300"
        />
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border">
          <thead className="bg-[#7E4363] text-white uppercase tracking-wider text-sm font-semibold">
            <tr>
              <th className="px-4 py-2 border">Bill ID</th>
              <th className="px-4 py-2 border">Created From</th>
              <th className="px-4 py-2 border">UHID / OP No.</th>
              <th className="px-4 py-2 border">Patient Name</th>
              <th className="px-4 py-2 border">Items</th>
              <th className="px-4 py-2 border">Date</th>
              <th className="px-4 py-2 border">Amount</th>
              <th className="px-4 py-2 border">Payment Method</th>
              <th className="px-4 py-2 border">Transaction ID</th>
              <th className="px-4 py-2 border">Paid Date</th>
              <th className="px-4 py-2 border">Discount</th>
              <th className="px-4 py-2 border">Balance</th>
              <th className="px-4 py-2 border">Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredBills.length > 0 ? (
              filteredBills
                .slice(
                  (currentPage - 1) * rowsPerPage,
                  currentPage * rowsPerPage,
                )
                .map((b) => (
                  <tr key={b.id} className="hover:bg-gray-100">
                    <td className="px-4 py-2 border">{b.bill_id}</td>
                    <td className="px-4 py-2 border">{b.created_from}</td>
                    <td className="px-4 py-2 border">
                      {patientData[b.id]?.uhid || "-"}
                    </td>
                    <td className="px-4 py-2 border">
                      {patientData[b.id]?.name || "Loading..."}
                    </td>
                    <td className="px-4 py-2 border max-w-[200px] overflow-hidden text-ellipsis whitespace-nowrap">
                      {(() => {
                        try {
                          const items =
                            typeof b.items === "string"
                              ? JSON.parse(b.items)
                              : b.items || [];
                          return (
                            items
                              .map(
                                (i) =>
                                  i.medicine ||
                                  i.product ||
                                  i.medicine_name ||
                                  i.item_name ||
                                  i.name,
                              )
                              .join(", ") || "-"
                          );
                        } catch (e) {
                          return "-";
                        }
                      })()}
                    </td>
                    <td className="px-4 py-2 border">{formatDate(b.date)}</td>
                    <td className="px-4 py-2 border">{b.amount}</td>
                    <td className="px-4 py-2 border">
                      {b.payment_method || "-"}
                    </td>
                    <td className="px-4 py-2 border">
                      {b.transaction_id || "-"}
                    </td>
                    <td className="px-4 py-2 border">
                      {formatDate(b.paid_date)}
                    </td>
                    <td className="px-4 py-2 border">{b.discount}</td>
                    <td className="px-4 py-2 border">{b.balance}</td>
                    <td className="px-4 py-2 border">
                      <button
                        onClick={() => setSelectedBill(b)}
                        className={`px-3 py-1 rounded-full text-xs font-bold uppercase transition-all hover:shadow-md 
                        ${
                          b.status?.toLowerCase() === "paid"
                            ? "bg-green-100 text-green-700 border border-green-200 hover:bg-green-200"
                            : "bg-orange-100 text-orange-700 border border-orange-200 hover:bg-orange-200"
                        }
                      `}
                      >
                        {b.status?.toLowerCase() === "paid" ? "PAID" : "UNPAID"}
                      </button>
                    </td>
                  </tr>
                ))
            ) : (
              <tr>
                <td colSpan={12} className="text-center py-4">
                  No bills found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      {filteredBills.length > rowsPerPage && (
        <div className="flex justify-between items-center mt-4">
          <div className="text-sm text-gray-500">
            Showing {(currentPage - 1) * rowsPerPage + 1} to{" "}
            {Math.min(currentPage * rowsPerPage, filteredBills.length)} of{" "}
            {filteredBills.length} entries
          </div>
          <div className="flex gap-2">
            <button


































              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 border rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <div className="flex items-center gap-1">
              {Array.from(
                { length: Math.ceil(filteredBills.length / rowsPerPage) },
                (_, i) => (
                  <button
                    key={i + 1}
                    onClick={() => setCurrentPage(i + 1)}
                    className={`w-10 h-10 rounded-lg border transition-all ${
                      currentPage === i + 1
                        ? "bg-[#14416D] text-white border-[#14416D]"
                        : "bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {i + 1}
                  </button>
                ),
              )}
            </div>
            <button
              onClick={() =>
                setCurrentPage((p) =>
                  Math.min(
                    Math.ceil(filteredBills.length / rowsPerPage),
                    p + 1,
                  ),
                )
              }
              disabled={
                currentPage === Math.ceil(filteredBills.length / rowsPerPage)
              }
              className="px-4 py-2 border rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {selectedBill && (
        <InvoiceModal
          bill={selectedBill}
          onClose={() => setSelectedBill(null)}
          API_BASE={API_BASE}
          token={token}
          onRefresh={fetchBills}
        />
      )}
    </div>
  );
}
