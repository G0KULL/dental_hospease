import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaArrowRight,
  FaUser,
  FaBriefcaseMedical,
  FaUsers,
} from "react-icons/fa";

export default function Consultation() {
  // Helper for today's date (local YYYY-MM-DD)
  const getTodayString = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate(),
    ).padStart(2, "0")}`;
  };

  const formatTime = (isoStr) => {
    if (!isoStr) return "-";
    try {
      return new Date(isoStr).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (e) {
      return "-";
    }
  };

  const calculateDuration = (startTime, endTime = new Date()) => {
    if (!startTime) return "";
    const start = new Date(startTime);
    const end = new Date(endTime);
    const diff = Math.floor((end - start) / 60000); // difference in minutes

    if (diff < 0) return "0m";
    if (diff < 60) return `${diff}m`;
    const hours = Math.floor(diff / 60);
    const mins = diff % 60;
    return `${hours}h ${mins}m`;
  };

  const navigate = useNavigate();

  const [fromDate, setFromDate] = useState(getTodayString());
  const [toDate, setToDate] = useState(getTodayString());
  const [selectedCard, setSelectedCard] = useState(null);
  const [showTable, setShowTable] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [allAppointments, setAllAppointments] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [optometryData, setOptometryData] = useState([]);
  const [consultationData, setConsultationData] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /** 📄 PAGINATION LOGIC */
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const API_BASE = import.meta.env.VITE_API_BASE;
  const token = localStorage.getItem("token");

  const counts = {
    "READY TO SEE": 0,
    "AT AR ROOM": 0,
    DILATATION: 0,
    "RE REFRACTION": 0,
    COUNSELLING: 0,
    CONSULTED: 0,
  };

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
  const dateFilteredPatients = filterAppointmentsByDate(patients);

  dateFilteredPatients.forEach((p) => {
    if (Array.isArray(p.patient_statuses)) {
      p.patient_statuses.forEach((bin) => {
        if (counts.hasOwnProperty(bin)) counts[bin]++;
      });
    }
  });

  const cardsData = [
    {
      id: 1,
      title: "READY TO SEE",
      count: counts["READY TO SEE"],
      color: "bg-[#D8434F9E]",
    },
    {
      id: 2,
      title: "AT AR ROOM",
      count: counts["AT AR ROOM"],
      color: "bg-[#0A62B96B]",
    },
    {
      id: 3,
      title: "DILATATION",
      count: counts["DILATATION"],
      color: "bg-[#EFB2319E]",
    },
    {
      id: 4,
      title: "RE REFRACTION",
      count: counts["RE REFRACTION"],
      color: "bg-[#15868A9E]",
    },
    {
      id: 5,
      title: "COUNSELLING",
      count: counts["COUNSELLING"],
      color: "bg-[#642D489E]",
    },
    {
      id: 6,
      title: "CONSULTED",
      count: counts["CONSULTED"],
      color: "bg-[#DD135D9E]",
    },
  ];

  const currentWorklist = selectedCard
    ? dateFilteredPatients.filter((p) =>
        p.patient_statuses.includes(selectedCard),
      )
    : dateFilteredPatients;

  const handleCardClick = (card) => {
    setSelectedCard(selectedCard === card.title ? null : card.title);
    setShowTable(true);
    setCurrentPage(1);
  };

  const handleRowClick = (patient) => {
    setSelectedPatient(patient);
  };

  const closePatientCard = () => {
    setSelectedPatient(null);
  };

  const handleStartConsultation = () => {
    if (selectedPatient) {
      navigate("/Reading", {
        state: {
          patient: selectedPatient,
          appointment: selectedPatient,
          intime: new Date().toISOString(),
        },
      });
    } else {
      navigate("/Reading");
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        // 1️⃣ Fetch all necessary data
        const [optoRes, apptRes, consultRes] = await Promise.all([
          fetch(`${API_BASE}/optometrys/`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_BASE}/appointments/`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_BASE}/consultations/`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        if (!optoRes.ok || !apptRes.ok || !consultRes.ok)
          throw new Error("Failed to fetch dashboard data");

        const optoList = await optoRes.json();
        const apptList = await apptRes.json();
        const consultList = await consultRes.json();

        setOptometryData(optoList);
        setAllAppointments(apptList);
        setConsultationData(consultList);

        // Process full worklist for table mapping
        const worklist = apptList.map((appt) => {
          const opto = optoList.find((o) => o.appointment_id === appt.id);
          const consult = consultList.find((c) => c.appointment_id === appt.id);

          const isDilated =
            opto &&
            ((opto.dia_od && opto.dia_od.trim() !== "") ||
              (opto.dia_os && opto.dia_os.trim() !== ""));

          const isCounselling =
            consult &&
            Array.isArray(consult.ot_counsil) &&
            consult.ot_counsil.length > 0;

          const isConsulted = !!consult;

          let bins = [];
          if (opto) bins.push("READY TO SEE");
          const status = (appt.status || "").toLowerCase();
          if (
            (status === "consultation" || status === "at consultation") &&
            !isConsulted
          ) {
            bins.push("AT AR ROOM");
          }
          if (isDilated) bins.push("DILATATION");
          if (isCounselling) bins.push("COUNSELLING");
          if (status === "re refraction") bins.push("RE REFRACTION");
          if (isConsulted) bins.push("CONSULTED");

          return {
            ...appt,
            op: appt.op_number || `APP-${appt.tokenNo}`,
            name: appt.fullName || appt.name,
            age: appt.age || "-",
            sex: appt.gender || "-",
            patient_statuses: bins,
            intime: appt.intime,
            type: appt.patient_type || "General",
            fee: appt.consultationFee || "₹0",
            scheme: appt.scheme || "-",
            category: appt.doctor.name || "-",
            remark: opto?.remarks || "-",
            appointment: appt,
            duration: isConsulted
              ? calculateDuration(appt.intime, consult.created_at)
              : calculateDuration(appt.intime),
          };
        });

        setPatients(worklist);
      } catch (err) {
        console.error("Error fetching data:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [API_BASE, token]);

  return (
    <div className="p-4 sm:p-8 relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 sm:mb-10 gap-4">
        <h2 className="text-xl sm:text-2xl font-poppins">
          DOCTOR / Waiting List
        </h2>
        {/* Top-right date inputs */}
        <div className="flex gap-4">
          <div className="flex flex-col">
            <label className="text-sm font-medium text-black">From Date</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="border border-gray-500 rounded-full px-3 py-1 focus:outline-none focus:ring-2 focus:ring-[#7E4363]"
            />
          </div>
          <div className="flex flex-col">
            <label className="text-sm font-medium text-black">To Date</label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="border border-gray-500 rounded-full px-3 py-1 focus:outline-none focus:ring-2 focus:ring-[#7E4363]"
            />
          </div>
        </div>
      </div>

      {/* 🔹 Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-14 justify-items-center">
        {cardsData.map((card) => (
          <div key={card.id} className="w-full">
            <div
              className={`relative w-full h-40 sm:h-48 p-6 rounded-xl shadow cursor-pointer text-center text-black transition-all ${
                card.color
              } ${
                selectedCard === card.title
                  ? "ring-4 ring-[#7E4363] ring-offset-2 scale-105"
                  : ""
              }`}
              onClick={() => handleCardClick(card)}
            >
              {/* Circle with Arrow */}
              <div className="absolute top-2 right-2 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white flex items-center justify-center shadow-md">
                <FaArrowRight className="text-gray-700 text-xs sm:text-sm" />
              </div>

              {/* Card Content */}
              <h1 className="text-3xl sm:text-4xl font-bold mt-4 sm:mt-6">
                {card.count}
              </h1>
              <p className="mt-4 sm:mt-6 font-poppins text-xl sm:text-3xl">
                {card.title}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* 🔹 Table */}
      {showTable && (
        <div className="mt-8 sm:mt-10 bg-white p-4 sm:p-8 relative overflow-x-auto rounded-lg shadow-sm border">
          <table
            className="w-full min-w-[700px] border-separate text-xs sm:text-sm"
            style={{ borderSpacing: "0 12px" }}
          >
            <thead>
              <tr className="bg-[#000000C2] text-left text-white uppercase text-xs sm:text-base rounded-lg font-poppins h-12 sm:h-20">
                <th className="px-4 py-1">OP Number</th>
                <th className="px-4 py-1">Patient name</th>
                <th className="px-4 py-1">Age</th>
                <th className="px-4 py-1">Sex</th>
                <th className="px-4 py-1">In Time</th>
                <th className="px-4 py-1">Status</th>
                <th className="px-4 py-1">Visit Date</th>
                <th className="px-4 py-1">Type</th>
                <th className="px-4 py-1">Fee</th>
                <th className="px-4 py-1">Scheme</th>
                <th className="px-4 py-1">Doctor</th>
                <th className="px-4 py-1">Patient Remarks</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <p className="mt-6 text-gray-500">Loading patients...</p>
              )}
              {error && <p className="mt-6 text-red-500">Error: {error}</p>}

              {(() => {
                const totalPages = Math.ceil(
                  currentWorklist.length / itemsPerPage,
                );
                const indexOfLastItem = currentPage * itemsPerPage;
                const indexOfFirstItem = indexOfLastItem - itemsPerPage;
                const currentItems = currentWorklist.slice(
                  indexOfFirstItem,
                  indexOfLastItem,
                );

                return (
                  <>
                    {currentItems.map((p) => (
                      <tr
                        key={p.id}
                        className="border-b bg-[#7E4363] hover:bg-[#6b3954] mb-2 h-16 sm:h-20 cursor-pointer text-white transition-colors"
                        onClick={() => handleRowClick(p)}
                      >
                        <td className="px-4 py-1 font-bold">{p.op}</td>
                        <td className="px-4 py-1 font-semibold">{p.name}</td>
                        <td className="px-4 py-1">{p.age}</td>
                        <td className="px-4 py-1">{p.sex}</td>
                        <td className="px-4 py-1 font-semibold text-yellow-300">
                          {formatTime(p.intime)}
                        </td>
                        <td className="px-4 py-1">
                          <div className="flex flex-col">
                            <span className="capitalize">
                              {Array.isArray(p.patient_statuses)
                                ? p.patient_statuses.join(", ")
                                : p.patient_statuses}
                            </span>
                            {p.duration && (
                              <span className="text-[10px] font-bold text-green-300 mt-1">
                                (T: {p.duration})
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-1">{p.visitDate}</td>
                        <td className="px-4 py-1 font-medium italic">
                          {p.type}
                        </td>
                        <td className="px-4 py-1">{p.fee}</td>
                        <td className="px-4 py-1">{p.scheme}</td>
                        <td className="px-4 py-1 font-bold italic">
                          {p.category}
                        </td>
                        <td className="px-4 py-1 text-xs italic">{p.remark}</td>
                      </tr>
                    ))}

                    {/* Pagination Controls moved below the table row mapping, inside the container */}
                    {totalPages > 1 && (
                      <tr>
                        <td colSpan={11}>
                          <div className="flex justify-center items-center gap-2 mt-8 mb-8 pb-4">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setCurrentPage(currentPage - 1);
                              }}
                              disabled={currentPage === 1}
                              className={`px-4 py-2 rounded-lg border ${
                                currentPage === 1
                                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                                  : "bg-white text-[#7E4363] hover:bg-[#7E4363] hover:text-white border-[#7E4363]"
                              } transition-colors`}
                            >
                              Prev
                            </button>
                            {Array.from(
                              { length: totalPages },
                              (_, i) => i + 1,
                            ).map((number) => (
                              <button
                                key={number}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setCurrentPage(number);
                                }}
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
                              onClick={(e) => {
                                e.stopPropagation();
                                setCurrentPage(currentPage + 1);
                              }}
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
                        </td>
                      </tr>
                    )}
                  </>
                );
              })()}
            </tbody>
          </table>
        </div>
      )}

      {/* 🔹 Patient Modal */}
      {selectedPatient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          {/* Background blur */}
          <div
            className="absolute inset-0 bg-black bg-opacity-40 backdrop-blur-sm"
            onClick={closePatientCard}
          ></div>

          {/* Modal Card */}
          <div className="relative bg-[#7E4363] rounded-xl shadow-lg w-full max-w-sm sm:max-w-md md:max-w-[400px] p-6 sm:p-10 flex flex-col items-center text-white">
            {/* Circle with image */}
            <div className="w-24 h-24 sm:w-40 sm:h-40 rounded-full bg-white flex items-center justify-center text-gray-700 text-4xl mb-4 overflow-hidden">
              <FaUser className="text-black text-4xl sm:text-5xl" />
            </div>

            {/* Patient Name */}
            <h2 className="text-base sm:text-lg font-poppins">
              {selectedPatient.name}
            </h2>
            <p className="text-xs sm:text-sm mt-1">
              {selectedPatient.age} Years
            </p>

            {/* Section Title */}
            <h3 className="uppercase text-sm sm:text-xl font-poppins mt-6 sm:mt-8 tracking-wide">
              General Consultation
            </h3>

            {/* ✅ Start Consultation Button */}
            <button
              onClick={handleStartConsultation}
              className="mt-4 w-full bg-white text-black rounded-full py-2 px-4 flex items-center justify-start space-x-3"
            >
              <FaBriefcaseMedical className="text-sm sm:text-lg" />
              <span className="font-poppins text-xs sm:text-base">
                Start Consultation
              </span>
            </button>

            <button className="mt-3 w-full bg-white text-black rounded-full py-2 px-4 flex items-center justify-start space-x-3">
              <FaUsers className="text-sm sm:text-lg" />
              <span className="font-poppins text-xs sm:text-base">
                Demographics
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
