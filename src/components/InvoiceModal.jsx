import React, { useRef, useEffect, useState } from "react";
import { useReactToPrint } from "react-to-print";
import { FaPrint, FaTimes } from "react-icons/fa";

const InvoiceModal = ({ bill, onClose, API_BASE, token, onRefresh }) => {
  const componentRef = useRef();
  const [patientDetails, setPatientDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  const handleMarkAsPaid = async () => {
    try {
      const res = await fetch(
        `${API_BASE}/bills/${bill.id}/status?status=PAID`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      if (res.ok) {
        if (onRefresh) onRefresh();
        onClose();
      } else {
        alert("Failed to update status");
      }
    } catch (err) {
      console.error(err);
      alert("Error updating status");
    }
  };

  const handlePrint = useReactToPrint({
    contentRef: componentRef,
  });

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      try {
        let pData = { name: "Unknown", mr_no: "-", address: "-" };

        if (bill.created_from === "appointment") {
          const res = await fetch(
            `${API_BASE}/appointments/${bill.reference_id}`,
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          );
          if (res.ok) {
            const data = await res.json();
            pData = {
              name: data.fullName,
              mr_no: data.patient_id, // assuming patient_id is mr_no or close enough for now
              // We might need to fetch patient endpoint for address if not in appointment
              // But let's check if appointment has it. usually appointment has patient_id.
            };
            // If we need more patient info, we can fetch patient by id
            if (data.patient_id) {
              const pRes = await fetch(
                `${API_BASE}/patients/${data.patient_id}`,
                {
                  headers: { Authorization: `Bearer ${token}` },
                },
              );
              if (pRes.ok) {
                const fullP = await pRes.json();
                pData = {
                  ...pData,
                  mr_no: fullP.custom_id || fullP.id,
                  address: fullP.address,
                  gender: fullP.gender,
                  age: fullP.age,
                  phone: fullP.phone,
                };
              }
            }
          }
        } else if (
          bill.created_from === "opticals" ||
          bill.created_from === "optical"
        ) {
          const res = await fetch(
            `${API_BASE}/optical_orders/${bill.reference_id}`,
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          );
          if (res.ok) {
            const data = await res.json();
            // Using the return object { order, patient }
            if (data.patient) {
              pData = {
                name: data.patient.name,
                mr_no: data.patient.custom_id || data.patient.id,
                address: data.patient.address,
                gender: data.patient.gender,
                age: data.patient.age,
                phone: data.patient.phone_number,
              };
            } else if (data.order?.patient_id) {
              // Fallback if patient object is missing but we have patient_id
              const pRes = await fetch(
                `${API_BASE}/patients/${data.order.patient_id}`,
                {
                  headers: { Authorization: `Bearer ${token}` },
                },
              );
              if (pRes.ok) {
                const fullP = await pRes.json();
                pData = {
                  name: fullP.name,
                  mr_no: fullP.custom_id || fullP.id,
                  address: fullP.address,
                  gender: fullP.gender,
                  age: fullP.age,
                  phone: fullP.phone,
                };
              }
            }
          }
        } else if (bill.created_from === "pharmacy") {
          const res = await fetch(
            `${API_BASE}/api/pharmacy/consultation-details/${bill.reference_id}`,
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          );
          if (res.ok) {
            const data = await res.json();
            // Fetch patient details using patient_id from consultation
            if (data.patient_id) {
              const pRes = await fetch(
                `${API_BASE}/patients/${data.patient_id}`,
                {
                  headers: { Authorization: `Bearer ${token}` },
                },
              );
              if (pRes.ok) {
                const fullP = await pRes.json();
                pData = {
                  name: fullP.name,
                  mr_no: fullP.custom_id || fullP.id,
                  address: fullP.address,
                  gender: fullP.gender,
                  age: fullP.age,
                  phone: fullP.phone,
                };
              } else {
                // Fallback to what we have in consultation data
                pData = {
                  name: data.patient_name || "Unknown",
                  mr_no: data.uhid || "-",
                  address: "-",
                };
              }
            } else {
              pData = {
                name: data.patient_name || "Unknown",
                mr_no: data.uhid || "-",
                address: "-",
              };
            }
          }
        }
        setPatientDetails(pData);
      } catch (err) {
        console.error("Failed to load invoice details", err);
      } finally {
        setLoading(false);
      }
    };

    if (bill) fetchDetails();
  }, [bill, API_BASE, token]);

  if (!bill) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto relative flex flex-col">
        {/* Toolbar */}
        <div className="flex justify-between items-center p-4 border-b bg-gray-50 flex-shrink-0 sticky top-0 z-10">
          <h2 className="text-xl font-bold text-gray-800">Invoice Details</h2>
          <div className="flex gap-4">
            {bill.status?.toLowerCase() !== "paid" && (
              <button
                onClick={handleMarkAsPaid}
                className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors shadow-sm"
              >
                Mark as Paid
              </button>
            )}
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <FaPrint /> Print Invoice
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-200 rounded-full transition-colors"
            >
              <FaTimes size={20} className="text-gray-600" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-8" ref={componentRef}>
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div className="bg-white p-4 border border-gray-200 rounded-lg">
              {/* Header */}
              <div className="flex justify-between items-start border-b pb-6 mb-6">
                <div>
                  <h1 className="text-3xl font-bold text-blue-900 mb-2">
                    Hospease Digital Healthcare
                  </h1>
                  <p className="text-sm text-gray-600">
                    Committed to Better Vision
                  </p>
                  <div className="mt-4 text-sm text-gray-500 space-y-1">
                    <p>Phone: 8129072717</p>
                    <p>Email: contact@hospease.com</p>
                  </div>
                </div>
                <div className="text-right">
                  <h2 className="text-2xl font-bold text-gray-800 uppercase tracking-widest mb-1">
                    Invoice
                  </h2>
                  <p className="font-semibold text-gray-600">#{bill.bill_id}</p>
                  <div className="mt-4 bg-gray-50 p-4 rounded-lg border border-gray-100 text-sm text-left inline-block min-w-[200px]">
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-500">Date:</span>
                      <span className="font-bold">
                        {new Date(bill.date).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Status:</span>
                      <span
                        className={`font-bold uppercase ${bill.status === "paid" ? "text-green-600" : "text-orange-500"}`}
                      >
                        {bill.status}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bill To */}
              <div className="mb-8">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">
                  Bill To
                </h3>
                <div className="bg-blue-50/50 p-4 rounded-lg border border-blue-100">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="font-bold text-lg text-gray-800">
                        {patientDetails?.name || "Unknown Patient"}
                      </p>
                      <p className="text-gray-600">{patientDetails?.address}</p>
                      <p className="text-gray-600">{patientDetails?.phone}</p>
                    </div>
                    <div className="text-right md:text-left">
                      <p className="text-sm text-gray-500">
                        <span className="font-semibold">MR No:</span>{" "}
                        {patientDetails?.mr_no}
                      </p>
                      <p className="text-sm text-gray-500">
                        <span className="font-semibold">Gender/Age:</span>{" "}
                        {patientDetails?.gender} / {patientDetails?.age}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Table */}
              <table className="w-full mb-8">
                <thead className="bg-gray-100 border-y border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600">
                      Description
                    </th>
                    <th className="px-4 py-3 text-right font-semibold text-gray-600">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {(() => {
                    let items = [];
                    try {
                      items =
                        typeof bill.items === "string"
                          ? JSON.parse(bill.items)
                          : bill.items || [];
                    } catch (e) {
                      console.error("Failed to parse items", e);
                      items = [];
                    }

                    if (items.length > 0) {
                      return items.map((item, idx) => (
                        <tr key={idx}>
                          <td className="px-4 py-4">
                            <p className="font-bold text-gray-800">
                              {item.medicine ||
                                item.product ||
                                item.medicine_name ||
                                item.item_name ||
                                item.name ||
                                "Service Item"}
                            </p>
                            <p className="text-sm text-gray-500">
                              Qty: {item.qty || item.quantity || 1}{" "}
                              {item.price ? `| Price: ₹${item.price}` : ""}
                            </p>
                          </td>
                          <td className="px-4 py-4 text-right font-bold text-gray-800">
                            ₹
                            {parseFloat(item.amount || item.total || 0).toFixed(
                              2,
                            )}
                          </td>
                        </tr>
                      ));
                    }

                    return (
                      <tr>
                        <td className="px-4 py-4">
                          <p className="font-bold text-gray-800">
                            {bill.created_from === "appointment"
                              ? "Consultation & Procedures"
                              : bill.created_from === "opticals" ||
                                  bill.created_from === "optical"
                                ? "Optical Order"
                                : "Medical Services"}
                          </p>
                          <p className="text-sm text-gray-500">
                            Ref: {bill.created_from.toUpperCase()} #
                            {bill.reference_id}
                          </p>
                        </td>
                        <td className="px-4 py-4 text-right font-bold text-gray-800">
                          ₹{parseFloat(bill.amount).toFixed(2)}
                        </td>
                      </tr>
                    );
                  })()}
                </tbody>
              </table>

              {/* Summary */}
              <div className="flex justify-end">
                <div className="w-full md:w-1/2 lg:w-1/3">
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-semibold text-gray-800">
                      ₹{parseFloat(bill.amount).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600">Discount</span>
                    <span className="font-semibold text-gray-800">
                      ₹{parseFloat(bill.discount || 0).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between py-3 border-b border-gray-200">
                    <span className="font-bold text-lg text-gray-800">
                      Net Total
                    </span>
                    <span className="font-bold text-lg text-blue-900">
                      ₹
                      {(
                        parseFloat(bill.amount) - parseFloat(bill.discount || 0)
                      ).toFixed(2)}
                    </span>
                  </div>

                  <div className="mt-4 pt-4 border-t border-dashed border-gray-300">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm text-gray-500">Paid Amount</span>
                      <span className="font-bold text-green-600">
                        ₹
                        {(
                          parseFloat(bill.amount) -
                          parseFloat(bill.discount || 0) -
                          parseFloat(bill.balance || 0)
                        ).toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-500">Balance Due</span>
                      <span className="font-bold text-red-500">
                        ₹{parseFloat(bill.balance || 0).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="mt-12 pt-8 border-t border-gray-200 text-center">
                <p className="text-gray-600 font-semibold mb-1">
                  Thank you for choosing Hospease Digital Healthcare!
                </p>
                <p className="text-xs text-gray-400">
                  Computer generated invoice. No signature required.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InvoiceModal;
