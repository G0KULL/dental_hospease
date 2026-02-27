import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { FaEdit, FaEye } from "react-icons/fa";
import OptoProfile from "./OptoProfile";

export default function DoctorWaitingList() {
  const navigate = useNavigate();
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [showTable, setShowTable] = useState(false);
  const [appointments, setAppointments] = useState([]);
  const [allAppointments, setAllAppointments] = useState([]);
  const [optometryRecords, setOptometryRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const uppercase = (str) => str.toUpperCase();
  // Helper for today's date (local YYYY-MM-DD)

  const getTodayString = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate(),
    ).padStart(2, "0")}`;
  };

  const [fromDate, setFromDate] = useState(getTodayString());
  const [toDate, setToDate] = useState(getTodayString());
  const [selectedCard, setSelectedCard] = useState(null);

  /** 📄 PAGINATION LOGIC */
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [fromDate, toDate]);

  const API_BASE = import.meta.env.VITE_API_BASE;
  const token = localStorage.getItem("token");

  const tableHeaders = [
    "OP Number",
    "Patient Name",
    "Age",
    "Sex",
    "Visit Date",
    "Type",
    "Fee",
    "Doctor",
    "Billing Type",
    "Status",
    "Actions",
  ];

  const filterAppointmentsByDate = (data) => {
    return data.filter((appt) => {
      const apptDateStr =
        appt.visitDate || appt.visit_date || appt.registrationDate;
      if (!apptDateStr) return false;

      const apptDate = new Date(apptDateStr).setHours(0, 0, 0, 0);
      const from = fromDate ? new Date(fromDate).setHours(0, 0, 0, 0) : null;
      const to = toDate ? new Date(toDate).setHours(0, 0, 0, 0) : null;

      if (from && apptDate < from) return false;
      if (to && apptDate > to) return false;

      return true;
    });
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        // Fetch appointments
        const appointmentsRes = await fetch(`${API_BASE}/appointments/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const appointmentsText = await appointmentsRes.text();
        if (!appointmentsRes.ok)
          throw new Error(
            `HTTP ${appointmentsRes.status}: ${appointmentsText}`,
          );
        const appointmentsData = JSON.parse(appointmentsText);
        const rawApps = Array.isArray(appointmentsData) ? appointmentsData : [];
        setAllAppointments(rawApps);

        // Include active statuses for the worklist
        const appointmentsList = rawApps.filter((appt) => {
          const s = (appt.status || "").toLowerCase();
          return ["on lounge", "at optometry", "dilated", "optometry"].includes(
            s,
          );
        });
        setAppointments(appointmentsList);

        // Fetch optometry records
        const optometryRes = await fetch(`${API_BASE}/optometrys/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (optometryRes.ok) {
          const optometryData = await optometryRes.json();
          const optometryList = Array.isArray(optometryData)
            ? optometryData
            : [];
          setOptometryRecords(optometryList);

          setOptometryRecords(optometryList);
        }
      } catch (err) {
        console.error("Error fetching data:", err);
        setError(err.message || "Failed to fetch data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [API_BASE, token]);

  // Use all appointments for counts, but filter by date
  const dateFilteredAllApps = filterAppointmentsByDate(allAppointments);
  const dateFilteredWorklist = filterAppointmentsByDate(appointments);

  const getDilationInfo = (apptId) => {
    return optometryRecords.find((o) => o.appointment_id === apptId);
  };

  const isDilated = (apptId) => {
    const opt = getDilationInfo(apptId);
    return (
      opt &&
      ((opt.dia_od && opt.dia_od.trim() !== "") ||
        (opt.dia_os && opt.dia_os.trim() !== ""))
    );
  };

  const counts = {
    "READY TO SEE": dateFilteredAllApps.filter(
      (a) => (a.status || "").toLowerCase() === "on lounge",
    ).length,
    "AT AR ROOM": dateFilteredAllApps.filter((a) => {
      const s = (a.status || "").toLowerCase();
      return (s === "at optometry" || s === "optometry") && !isDilated(a.id);
    }).length,
    DILATATION: dateFilteredAllApps.filter((a) => isDilated(a.id)).length,
  };

  const cards = [
    {
      count: counts["READY TO SEE"],
      label: "READY TO SEE",
      color: "bg-[#D8434F9E]",
    },
    {
      count: counts["AT AR ROOM"],
      label: "AT AR ROOM",
      color: "bg-[#0A62B96B]",
    },
    {
      count: counts["DILATATION"],
      label: "DILATATION",
      color: "bg-[#EFB2319E]",
    },
  ];

  const filterByCard = (data) => {
    if (!selectedCard) return data;
    const card = selectedCard.toLowerCase();
    if (card === "ready to see") {
      return data.filter(
        (appt) => (appt.status || "").toLowerCase() === "on lounge",
      );
    }
    if (card === "at ar room") {
      return data.filter((appt) => {
        const s = (appt.status || "").toLowerCase();
        return (
          (s === "at optometry" || s === "optometry") && !isDilated(appt.id)
        );
      });
    }
    if (card === "dilatation") {
      return data.filter((appt) => isDilated(appt.id));
    }
    return data;
  };

  const filteredAppointments = filterAppointmentsByDate(appointments);
  const latestAppointments = filterByCard(filteredAppointments);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = latestAppointments.slice(
    indexOfFirstItem,
    indexOfLastItem,
  );
  const totalPages = Math.ceil(latestAppointments.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  // Unified fetch & navigate handler
  const fetchAndNavigate = async (appointment, options = {}) => {
    const { viewOnly = false, createNew = false } = options;
    try {
      let appointmentData = { ...appointment };

      if (!createNew && appointment.optometryId) {
        const res = await fetch(
          `${API_BASE}/optometrys/${appointment.optometryId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        if (!res.ok) throw new Error("Failed to fetch optometry data");
        const optometryData = await res.json();
        appointmentData = { ...appointmentData, ...optometryData };
      }

      navigate(`/optometry/${appointment.id}`, {
        state: { appointment: appointmentData, viewOnly, createNew },
      });
    } catch (err) {
      console.error(err);
      alert("Failed to load optometry data");
    }
  };

  const handleView = (appointment) =>
    fetchAndNavigate(appointment, { viewOnly: true });
  const handleEdit = (appointment) =>
    fetchAndNavigate(appointment, { viewOnly: false });
  const handleAdd = (appointment) =>
    fetchAndNavigate(appointment, { createNew: true });

  return (
    <div className="w-full relative min-h-screen bg-gray-100 p-10 flex flex-col items-center justify-start transition-all duration-300">
      {/* Top-right date inputs */}
      <div className="absolute top-4 mt-10 right-9 mr-36 flex gap-4">
        <div className="flex flex-col">
          <label className="text-sm font-medium text-black">From Date</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="border border-gray-500 rounded-full px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>
        <div className="flex flex-col">
          <label className="text-sm font-medium text-black">To Date</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="border border-gray-500 rounded-full px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 mt-32 gap-10 justify-center">
        {cards.map((item, idx) => (
          <div
            key={idx}
            className={`relative ${item.color} rounded-xl flex flex-col items-center justify-center shadow-lg cursor-pointer transform hover:scale-105 transition w-[389px] h-[196px] max-w-full ${
              selectedCard === item.label
                ? "ring-4 ring-white ring-offset-2 scale-105"
                : ""
            }`}
            onClick={() => {
              setSelectedCard(selectedCard === item.label ? null : item.label);
              setShowTable(true);
            }}
          >
            <div className="absolute top-4 right-4 bg-white rounded-full p-2 shadow-md">
              <ArrowUpRight className="w-6 h-6 text-black" />
            </div>
            <div className="text-center">
              <p className="text-5xl font-bold text-black">{item.count}</p>
              <p className="text-3xl font-semibold">{item.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Loading & Error */}
      {loading && (
        <p className="mt-10 text-lg text-gray-600">Loading appointments...</p>
      )}
      {error && <p className="mt-10 text-lg text-red-600">{error}</p>}

      {/* Table */}
      {showTable && !loading && !error && (
        <div className="w-full mt-10">
          <div className="overflow-x-auto">
            <table className="w-full border-separate border-spacing-y-3 text-lg">
              <thead>
                <tr className="bg-gray-800 text-white">
                  {tableHeaders.map((head, i) => (
                    <th key={i} className="px-6 py-4 text-left">
                      {head}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {currentItems.map((p, i) => (
                  <tr
                    key={i}
                    className="bg-[#7E4363] text-white transition rounded-lg cursor-pointer"
                  >
                    <td
                      className="px-6 py-4"
                      onClick={() => setSelectedPatient(p)}
                      uppercase
                    >
                      {p.custom_id || `APPT-${uppercase(p.tokenNo)}`}
                    </td>
                    <td
                      className="px-6 py-4"
                      onClick={() => setSelectedPatient(p)}
                    >
                      {p.fullName}
                    </td>
                    <td
                      className="px-6 py-4"
                      onClick={() => setSelectedPatient(p)}
                    >
                      {p.age}
                    </td>
                    <td
                      className="px-6 py-4"
                      onClick={() => setSelectedPatient(p)}
                    >
                      {p.gender}
                    </td>
                    <td
                      className="px-6 py-4"
                      onClick={() => setSelectedPatient(p)}
                    >
                      {p.visitDate || p.visit_date
                        ? new Date(
                            p.visitDate || p.visit_date,
                          ).toLocaleDateString()
                        : "-"}
                    </td>
                    <td
                      className="px-6 py-4"
                      onClick={() => setSelectedPatient(p)}
                    >
                      {p.patient_type}
                    </td>
                    <td
                      className="px-6 py-4"
                      onClick={() => setSelectedPatient(p)}
                    >
                      {p.consultationFee || 0}
                    </td>
                    <td
                      className="px-6 py-4"
                      onClick={() => setSelectedPatient(p)}
                    >
                      {p.doctor.name || "-"}
                    </td>
                    <td
                      className="px-6 py-4"
                      onClick={() => setSelectedPatient(p)}
                    >
                      {p.billingType || "-"}
                    </td>
                    <td
                      className="px-6 py-4 font-semibold text-yellow-300"
                      onClick={() => setSelectedPatient(p)}
                    >
                      {p.status || "-"}
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 flex gap-5">
                      <button
                        className="text-blue-600 hover:text-blue-800"
                        onClick={() => handleView(p)}
                      >
                        <FaEye title="View" />
                      </button>
                      <button
                        className="text-green-600 hover:text-green-800"
                        onClick={() => handleEdit(p)}
                      >
                        <FaEdit title="Edit" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-8 mb-8">
              <button
                onClick={() => paginate(currentPage - 1)}
                disabled={currentPage === 1}
                className={`px-4 py-2 rounded-lg border ${
                  currentPage === 1
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-white text-[#7E4363] hover:bg-[#7E4363] hover:text-white border-[#7E4363]"
                } transition-colors`}
              >
                Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (number) => (
                  <button
                    key={number}
                    onClick={() => paginate(number)}
                    className={`px-4 py-2 rounded-lg border ${
                      currentPage === number
                        ? "bg-[#7E4363] text-white border-[#7E4363]"
                        : "bg-white text-[#7E4363] hover:bg-[#7E4363] hover:text-white border-[#7E4363]"
                    } transition-colors`}
                  >
                    {number}
                  </button>
                ),
              )}
              <button
                onClick={() => paginate(currentPage + 1)}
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
          )}
        </div>
      )}

      {/* Popup Modal */}
      {selectedPatient && (
        <div className="fixed inset-0 flex items-center justify-center z-50 backdrop-blur-md">
          <OptoProfile
            patient={selectedPatient}
            onClose={() => setSelectedPatient(null)}
          />
        </div>
      )}
    </div>
  );
}
