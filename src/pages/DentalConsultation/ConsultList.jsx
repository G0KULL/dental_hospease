import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  Search,
  Filter,
  Eye,
  Edit3,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Stethoscope,
  ScanLine,
} from "lucide-react";
import PatientExaminationProfile from "./PatientExaminationProfile";

export default function DentalWorklist() {
  const navigate = useNavigate();
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [allAppointments, setAllAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const getTodayString = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate(),
    ).padStart(2, "0")}`;
  };

  const [fromDate, setFromDate] = useState(getTodayString());
  const [toDate, setToDate] = useState(getTodayString());
  const [selectedCard, setSelectedCard] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const API_BASE = import.meta.env.VITE_API_BASE;
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const appointmentsRes = await fetch(`${API_BASE}/appointments/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!appointmentsRes.ok)
          throw new Error("Failed to fetch appointments");
        const appointmentsData = await appointmentsRes.json();
        const rawApps = Array.isArray(appointmentsData) ? appointmentsData : [];
        setAllAppointments(rawApps);

        const worklist = rawApps.filter((appt) => {
          const s = (appt.status || "").toLowerCase();
          return [
            "on lounge",
            "at optometry",
            "dilated",
            "optometry",
            "in examination",
          ].includes(s);
        });
        setAppointments(worklist);
      } catch (err) {
        console.error("Error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [API_BASE, token]);

  const filteredByDate = (data) => {
    return data.filter((appt) => {
      const apptDateStr =
        appt.visitDate || appt.visit_date || appt.registrationDate;
      if (!apptDateStr) return false;
      const apptDate = new Date(apptDateStr).setHours(0, 0, 0, 0);
      const from = fromDate ? new Date(fromDate).setHours(0, 0, 0, 0) : null;
      const to = toDate ? new Date(toDate).setHours(0, 0, 0, 0) : null;
      return (!from || apptDate >= from) && (!to || apptDate <= to);
    });
  };

  const counts = {
    "READY FOR EXAM": filteredByDate(allAppointments).filter(
      (a) => (a.status || "").toLowerCase() === "on lounge",
    ).length,
    "TREATMENT AREA": filteredByDate(allAppointments).filter((a) =>
      ["at optometry", "optometry", "in examination"].includes(
        (a.status || "").toLowerCase(),
      ),
    ).length,
    "X-RAY / SCAN": filteredByDate(allAppointments).filter(
      (a) => (a.status || "").toLowerCase() === "dilated",
    ).length,
  };

  const cards = [
    {
      label: "READY FOR EXAM",
      count: counts["READY FOR EXAM"],
      icon: ClipboardCheck,
      color: "sky",
    },
    {
      label: "TREATMENT AREA",
      count: counts["TREATMENT AREA"],
      icon: Stethoscope,
      color: "blue",
    },
    {
      label: "X-RAY / SCAN",
      count: counts["X-RAY / SCAN"],
      icon: ScanLine,
      color: "cyan",
    },
  ];

  const processedData = filteredByDate(appointments).filter(
    (appt) =>
      appt.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      appt.custom_id?.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const paginatedData = processedData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );
  const totalPages = Math.ceil(processedData.length / itemsPerPage);

  const handleAction = (appt, viewOnly = false) => {
    navigate(`/dental-exam/${appt.id}`, {
      state: { appointment: appt, viewOnly },
    });
  };

  return (
    <div className="min-h-screen bg-[#f0f7ff] p-6 md:p-10">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-2 h-10 bg-sky-600 rounded-full" />
            <div>
              <h1 className="text-3xl font-bold text-slate-900">
                Dental Worklist
              </h1>
              <p className="text-slate-500 text-sm font-medium">
                Monitoring clinical patient flow
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-[#eef6ff] p-2.5 rounded-2xl shadow-sm border border-blue-100">
            <div className="flex flex-col px-3 border-r border-blue-200">
              <span className="text-[10px] uppercase font-bold text-sky-400">
                From
              </span>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="text-sm font-bold text-sky-700 outline-none bg-transparent"
              />
            </div>
            <div className="flex flex-col px-3">
              <span className="text-[10px] uppercase font-bold text-sky-400">
                To
              </span>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="text-sm font-bold text-sky-700 outline-none bg-transparent"
              />
            </div>
          </div>
        </div>

        {/* Status Cards - Blue Standard */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {cards.map((card, idx) => {
            const Icon = card.icon;
            const isSelected = selectedCard === card.label;
            return (
              <div
                key={idx}
                onClick={() => setSelectedCard(isSelected ? null : card.label)}
                className={`group relative overflow-hidden bg-[#eef6ff] p-6 rounded-[2rem] border transition-all duration-300 cursor-pointer hover:shadow-xl hover:-translate-y-1 ${isSelected ? "border-sky-500 ring-4 ring-sky-100 bg-white" : "border-blue-100"}`}
              >
                <div className="flex items-center justify-between relative z-10">
                  <div
                    className={`p-4 rounded-2xl bg-white text-sky-600 group-hover:bg-sky-600 group-hover:text-white group-hover:scale-110 transition-all shadow-sm`}
                  >
                    <Icon className="w-8 h-8" />
                  </div>
                  <ArrowUpRight
                    className={`w-6 h-6 text-sky-200 group-hover:text-sky-500 transition-colors`}
                  />
                </div>
                <div className="mt-8 relative z-10">
                  <div className="text-4xl font-extrabold text-slate-900 mb-1 tracking-tight">
                    {card.count}
                  </div>
                  <div className="text-[10px] font-bold text-slate-400 tracking-[0.2em] uppercase">
                    {card.label}
                  </div>
                </div>
                <div
                  className={`absolute -right-6 -bottom-6 w-24 h-24 bg-sky-200/40 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-all duration-500`}
                />
              </div>
            );
          })}
        </div>

        {/* Filters & Search */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-[#eef6ff] p-4 rounded-[2rem] border border-blue-100 shadow-sm">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-sky-400" />
            <input
              type="text"
              placeholder="Search by patient name or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-14 pr-6 py-3.5 bg-white border border-blue-50 rounded-2xl focus:ring-4 focus:ring-sky-100 transition-all text-sm font-medium shadow-inner"
            />
          </div>
          <button className="flex items-center gap-2 px-8 py-3.5 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all active:scale-95 shadow-lg shadow-blue-100">
            <Filter className="w-5 h-5" />
            <span>Advanced Filters</span>
          </button>
        </div>

        {/* Content Table - Clinical Blue */}
        <div className="bg-white rounded-[2rem] border border-blue-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-[#f0f7ff] border-b border-blue-50">
                  <th className="px-8 py-6 text-[10px] font-bold text-sky-800 uppercase tracking-[0.2em]">
                    Patient Details
                  </th>
                  <th className="px-8 py-6 text-[10px] font-bold text-sky-800 uppercase tracking-[0.2em]">
                    Visit Info
                  </th>
                  <th className="px-8 py-6 text-[10px] font-bold text-sky-800 uppercase tracking-[0.2em]">
                    Doctor
                  </th>
                  <th className="px-8 py-6 text-[10px] font-bold text-sky-800 uppercase tracking-[0.2em]">
                    Status
                  </th>
                  <th className="px-8 py-6 text-[10px] font-bold text-sky-800 uppercase tracking-[0.2em]">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-50">
                {paginatedData.map((p, i) => (
                  <tr
                    key={i}
                    className="hover:bg-blue-50/30 transition-colors group"
                  >
                    <td
                      className="px-8 py-6 cursor-pointer"
                      onClick={() => setSelectedPatient(p)}
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-[#eef6ff] text-sky-600 flex items-center justify-center font-bold text-lg shadow-sm border border-blue-50">
                          {p.fullName?.charAt(0)}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900">
                            {p.fullName}
                          </div>
                          <div className="text-xs text-slate-500 font-medium">
                            {p.custom_id || `TOKEN-${p.tokenNo}`} • {p.age}y •{" "}
                            {p.gender}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="text-sm font-bold text-slate-700">
                        {p.visitDate
                          ? new Date(p.visitDate).toLocaleDateString()
                          : "-"}
                      </div>
                      <div className="text-xs text-sky-500 capitalize font-bold">
                        {p.patient_type}
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="text-sm font-bold text-slate-700">
                        {p.doctor?.name || "-"}
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span
                        className={`px-4 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider ${
                          (p.status || "").toLowerCase() === "on lounge"
                            ? "bg-sky-100 text-sky-700"
                            : "bg-teal-100 text-teal-700"
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-all translate-x-3 group-hover:translate-x-0">
                        <button
                          onClick={() => handleAction(p, true)}
                          className="p-2.5 hover:bg-sky-50 text-sky-600 rounded-xl transition-all shadow-sm"
                        >
                          <Eye className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleAction(p, false)}
                          className="p-2.5 bg-sky-600 text-white rounded-xl hover:bg-sky-700 transition-all shadow-lg shadow-sky-100 active:scale-95"
                        >
                          <Edit3 className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="p-8 border-t border-blue-50 flex items-center justify-between bg-[#fcfdfe]">
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">
                Showing{" "}
                {processedData.length > 0
                  ? (currentPage - 1) * itemsPerPage + 1
                  : 0}{" "}
                to {Math.min(currentPage * itemsPerPage, processedData.length)}{" "}
                of {processedData.length} records
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(1, prev - 1))
                  }
                  disabled={currentPage === 1}
                  className="p-2.5 rounded-xl border border-blue-100 hover:bg-blue-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronLeft className="w-5 h-5 text-sky-600" />
                </button>
                <div className="flex items-center gap-1">
                  {[...Array(totalPages)].map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentPage(i + 1)}
                      className={`w-10 h-10 rounded-xl text-xs font-bold transition-all ${currentPage === i + 1 ? "bg-sky-600 text-white shadow-lg shadow-sky-200" : "hover:bg-blue-50 text-sky-600"}`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                  }
                  disabled={currentPage === totalPages}
                  className="p-2.5 rounded-xl border border-blue-100 hover:bg-blue-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronRight className="w-5 h-5 text-sky-600" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {selectedPatient && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
            onClick={() => setSelectedPatient(null)}
          />
          <div className="relative z-10 w-full max-w-md animate-in fade-in zoom-in duration-300">
            <PatientExaminationProfile
              patient={selectedPatient}
              onClose={() => setSelectedPatient(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
