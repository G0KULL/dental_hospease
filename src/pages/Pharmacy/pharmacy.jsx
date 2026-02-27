import React, { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";

// Import your medicine components
import AddMedicines from "./AddMedicines";
import ViewMedicines from "./ViewMedicines";

const API_BASE = import.meta.env.VITE_API_BASE;
const API = `${API_BASE}/api/pharmacy`;
const BILLS_API = `${API_BASE}/bills/`;

const Pharmacy = () => {
  const [activePage, setActivePage] = useState("PharmacyMenu");
  const [activeSection, setActiveSection] = useState("View Prescription");
  const [triangleLeft, setTriangleLeft] = useState(0);
  const [isPopping, setIsPopping] = useState(false);
  const buttonRefs = useRef({});

  const [prescriptions, setPrescriptions] = useState([]);
  const [nonMoving, setNonMoving] = useState([]);
  const [expired, setExpired] = useState([]);
  const [loading, setLoading] = useState(false);

  /** 📄 PAGINATION STATE */
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const navigate = useNavigate();

  const sections = [
    { name: "View Prescription" },
    { name: "View Unpaid" },
    { name: "Add Medicines" },
    { name: "View Medicines" },
  ];

  // Reset page when switching sections or pages
  useEffect(() => {
    setCurrentPage(1);
  }, [activePage, activeSection]);

  /** 🔹 Fetch data on page click (prescriptions + bills) */
  const loadPharmacyData = useCallback(async () => {
    setLoading(true);
    try {
      const [presRes, billsRes] = await Promise.all([
        axios.get(`${API}/prescriptions`),
        axios.get(BILLS_API),
      ]);

      const pres = Array.isArray(presRes.data) ? presRes.data : [];
      const bills = Array.isArray(billsRes.data) ? billsRes.data : [];

      // Pre-filter pharmacy bills for faster lookup
      const pharmacyBills = bills.filter(
        (b) => (b.created_from || "").toLowerCase() === "pharmacy",
      );

      // Build a map: reference_id -> latest bill
      const billMap = {};
      pharmacyBills.forEach((b) => {
        const ref = b.reference_id ?? null;
        if (ref === null) return;
        const existing = billMap[ref];

        const existingTime = existing?.created_at
          ? new Date(existing.created_at).getTime()
          : existing?.id || 0;
        const currentTime = b.created_at
          ? new Date(b.created_at).getTime()
          : b.id || 0;

        if (!existing || currentTime >= existingTime) {
          billMap[ref] = b;
        }
      });

      // Merge status into prescriptions
      const merged = pres
        .map((p) => {
          const bill = billMap[p.id];
          return {
            ...p,
            status: bill ? (bill.status ?? "UNPAID") : "UNPAID",
          };
        })
        .sort((a, b) => (b.id || 0) - (a.id || 0));

      setPrescriptions(merged);
    } catch (err) {
      console.error("Failed to load pharmacy data:", err);
      Swal.fire("Error", "Failed to load prescriptions or bills", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activePage === "PharmacyMenu") {
      loadPharmacyData();
    } else if (activePage === "NonMoving") {
      setLoading(true);
      axios
        .get(`${API}/non-moving`)
        .then((res) => {
          const data = (res.data || []).sort(
            (a, b) => (b.id || 0) - (a.id || 0),
          );
          setNonMoving(data);
        })
        .catch(() => setNonMoving([]))
        .finally(() => setLoading(false));
    } else if (activePage === "Expire") {
      setLoading(true);
      axios
        .get(`${API}/expired`)
        .then((res) => {
          const data = (res.data || []).sort(
            (a, b) => (b.id || 0) - (a.id || 0),
          );
          setExpired(data);
        })
        .catch(() => setExpired([]))
        .finally(() => setLoading(false));
    }
  }, [activePage, loadPharmacyData]);

  /** 🔹 Triangle animation */
  useEffect(() => {
    if (activePage === "PharmacyMenu" && buttonRefs.current[activeSection]) {
      const btn = buttonRefs.current[activeSection];
      const rect = btn.getBoundingClientRect();
      const parent = btn.parentElement;
      if (parent) {
        const parentRect = parent.getBoundingClientRect();
        setTriangleLeft(rect.left - parentRect.left + rect.width / 2 - 16);
        setIsPopping(true);
        const timer = setTimeout(() => setIsPopping(false), 300);
        return () => clearTimeout(timer);
      }
    }
  }, [activeSection, activePage]);

  const handleActionClick = (label, row) => {
    if (label === "Pay") {
      navigate("/pharmacyBill", { state: row });
    }
  };

  /** 📄 RENDER HELPERS */
  const renderPagination = (totalItems) => {
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    if (totalPages <= 1) return null;

    return (
      <div className="flex justify-center items-center gap-2 mt-8 mb-8">
        <button
          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          disabled={currentPage === 1}
          className={`px-4 py-2 rounded-lg border ${
            currentPage === 1
              ? "bg-gray-100 text-gray-400 cursor-not-allowed"
              : "bg-white text-[#7E4363] hover:bg-[#7E4363] hover:text-white border-[#7E4363]"
          } transition-colors`}
        >
          Prev
        </button>
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((number) => (
          <button
            key={number}
            onClick={() => setCurrentPage(number)}
            className={`px-4 py-2 rounded-lg border ${
              currentPage === number
                ? "bg-[#7E4363] text-white border-[#7E4363]"
                : "bg-white text-[#7E4363] hover:bg-[#7E4363] hover:text-white border-[#7E4363]"
            } transition-colors`}
          >
            {number}
          </button>
        ))}
        <button
          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
          disabled={currentPage === totalPages}
          className={`px-4 py-2 rounded-lg border ${
            currentPage === totalPages
              ? "bg-gray-100 text-gray-400 cursor-not-allowed"
              : "bg-white text-[#7E4363] hover:bg-[#7E4363] hover:text-white border-[#7E4363]"
          } transition-colors`}
        >
          Next
        </button>
      </div>
    );
  };

  const renderPrescriptionTable = (data) => {
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = data.slice(indexOfFirstItem, indexOfLastItem);

    const headers = [
      "Prescription ID",
      "Patient Name",
      "Doctor Name",
      "Date",
      "Status",
      "Action",
    ];

    return (
      <div className="overflow-x-auto mt-6 shadow-sm rounded-lg">
        <div className="min-w-[800px] bg-white">
          <div className="relative">
            <div
              className="grid bg-[#7E4363] text-white px-6 py-4 font-semibold"
              style={{ gridTemplateColumns: `repeat(${headers.length}, 1fr)` }}
            >
              {headers.map((h) => (
                <div key={h}>{h}</div>
              ))}
            </div>
            <div
              className="absolute -top-4 w-0 h-0 border-l-[16px] border-r-[16px] border-b-[20px] border-b-[#7E4363] hidden md:block transition-all duration-300"
              style={{
                left: triangleLeft,
                transform: `scale(${isPopping ? 1.5 : 1})`,
              }}
            />
          </div>

          {!loading && currentItems.length === 0 && (
            <div className="p-12 text-center text-gray-500">
              No prescriptions found.
            </div>
          )}

          {currentItems.map((row) => (
            <div
              key={row.id}
              className="grid gap-4 p-4 border-b hover:bg-gray-50 transition-colors items-center"
              style={{ gridTemplateColumns: `repeat(${headers.length}, 1fr)` }}
            >
              <div className="font-medium text-gray-700">#{row.id}</div>
              <div className="text-gray-800 font-semibold">{row.patient}</div>
              <div className="text-gray-600">{row.doctor}</div>
              <div className="text-gray-600">{row.date}</div>
              <div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold ${
                    (row.status || "").toLowerCase() === "paid"
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {row.status || "UNPAID"}
                </span>
              </div>
              <div>
                {(row.status || "").toLowerCase() !== "paid" && (
                  <button
                    onClick={() => handleActionClick("Pay", row)}
                    className="bg-[#7E4363] text-white px-6 py-1.5 rounded-full hover:bg-[#6a3553] transition-colors shadow-sm text-sm"
                  >
                    Pay
                  </button>
                )}
              </div>
            </div>
          ))}
          {renderPagination(data.length)}
        </div>
      </div>
    );
  };

  const renderMedicineTable = (data, type) => {
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = data.slice(indexOfFirstItem, indexOfLastItem);

    const isExpired = type === "Expire";
    const headers = isExpired
      ? [
          "Med ID",
          "Name",
          "Batch",
          "Stock",
          "Expiry",
          "Days",
          "Supplier",
          "Remarks",
        ]
      : [
          "Med ID",
          "Name",
          "Batch",
          "Stock",
          "Last Issued",
          "Supplier",
          "Remarks",
        ];

    return (
      <div className="overflow-x-auto mt-6 shadow-sm rounded-lg overflow-hidden">
        <table className="w-full border-collapse bg-white">
          <thead className="bg-[#7E4363] text-white">
            <tr>
              {headers.map((h) => (
                <th key={h} className="px-4 py-3 text-left font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {!loading && currentItems.length === 0 && (
              <tr>
                <td
                  colSpan={headers.length}
                  className="p-12 text-center text-gray-500"
                >
                  No data available.
                </td>
              </tr>
            )}
            {currentItems.map((m, i) => (
              <tr
                key={m.id || i}
                className="border-b hover:bg-gray-50 transition-colors"
              >
                <td className="px-4 py-3 text-gray-700">{m.id}</td>
                <td className="px-4 py-3 font-medium text-[#7E4363]">
                  {m.name}
                </td>
                <td className="px-4 py-3">{m.batch}</td>
                <td className="px-4 py-3">{m.stock}</td>
                <td className="px-4 py-3">
                  {isExpired ? m.expired : m.issued}
                </td>
                {isExpired && <td className="px-4 py-3">{m.days}</td>}
                <td className="px-4 py-3 truncate max-w-[150px]">
                  {m.supplier}
                </td>
                <td className="px-4 py-3 text-sm italic text-gray-500">
                  {m.remarks}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {renderPagination(data.length)}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4 sm:p-6 md:p-8 font-poppins text-gray-800">
      {/* TOP NAVIGATION */}
      <div className="flex flex-wrap justify-center gap-4 mb-8">
        {["PharmacyMenu", "NonMoving", "Expire"].map((p) => (
          <button
            key={p}
            onClick={() => setActivePage(p)}
            className={`px-8 py-3 rounded-xl text-lg font-bold transition-all duration-300 shadow-md transform hover:scale-105 ${
              activePage === p
                ? "bg-[#7E4363] text-white ring-4 ring-[#7E4363]/20"
                : "bg-white text-gray-700 border border-gray-100 hover:bg-gray-50"
            }`}
          >
            {p === "PharmacyMenu"
              ? "Pharmacy Menu"
              : p === "NonMoving"
                ? "Non Moving"
                : "Expired"}
          </button>
        ))}
      </div>

      {loading && (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#7E4363]"></div>
        </div>
      )}

      {/* PHARMACY MENU CONTENT */}
      {!loading && activePage === "PharmacyMenu" && (
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap justify-center gap-3 mb-6 relative">
            {sections.map((section) => (
              <button
                key={section.name}
                ref={(el) => (buttonRefs.current[section.name] = el)}
                onClick={() => setActiveSection(section.name)}
                className={`px-6 py-2.5 rounded-full text-base font-semibold transition-all duration-300 shadow-sm ${
                  activeSection === section.name
                    ? "bg-[#7E4363] text-white"
                    : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50"
                }`}
              >
                {section.name}
              </button>
            ))}
          </div>

          <div className="mt-4">
            {activeSection === "Add Medicines" && <AddMedicines />}
            {activeSection === "View Medicines" && <ViewMedicines />}
            {activeSection === "View Prescription" &&
              renderPrescriptionTable(prescriptions)}
            {activeSection === "View Unpaid" &&
              renderPrescriptionTable(
                prescriptions.filter(
                  (p) => (p.status || "").toLowerCase() !== "paid",
                ),
              )}
          </div>
        </div>
      )}

      {/* NON MOVING & EXPIRED TABLES */}
      {!loading && activePage === "NonMoving" && (
        <div className="max-w-7xl mx-auto">
          <div className="bg-white p-6 rounded-2xl shadow-sm mb-6 flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-800">
              Non-Moving Inventory
            </h2>
            <span className="bg-orange-100 text-orange-700 px-4 py-1 rounded-full text-sm font-bold">
              {nonMoving.length} Items Found
            </span>
          </div>
          {renderMedicineTable(nonMoving, "NonMoving")}
        </div>
      )}

      {!loading && activePage === "Expire" && (
        <div className="max-w-7xl mx-auto">
          <div className="bg-white p-6 rounded-2xl shadow-sm mb-6 flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-800">
              Expired Medicines
            </h2>
            <span className="bg-red-100 text-red-700 px-4 py-1 rounded-full text-sm font-bold">
              {expired.length} Items Found
            </span>
          </div>
          {renderMedicineTable(expired, "Expire")}
        </div>
      )}
    </div>
  );
};

export default Pharmacy;
