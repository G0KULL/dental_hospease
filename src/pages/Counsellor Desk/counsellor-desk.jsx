import { useState, useEffect } from "react";
import { FaArrowRight } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

export default function Counsellordesk() {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [searchName, setSearchName] = useState("");
  const [procedureFilter, setProcedureFilter] = useState("All");
  const [showTable, setShowTable] = useState(false);
  const [patientDetails, setPatientDetails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cardsCount, setCardsCount] = useState([0, 0, 0, 0, 0, 0]);

  /** 📄 PAGINATION LOGIC */
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const navigate = useNavigate();

  const API_BASE = import.meta.env.VITE_API_BASE;
  const token = localStorage.getItem("token");

  const cardsData = [
    { id: 1, title: "READY TO SEE", color: "bg-[#D8434F9E]" },
    { id: 2, title: "AT AR ROOM", color: "bg-[#0A62B96B]" },
    { id: 3, title: "DILATATION", color: "bg-[#EFB2319E]" },
    { id: 4, title: "RE REFRACTION", color: "bg-[#15868A9E]" },
    { id: 5, title: "COUNSELLING", color: "bg-[#642D489E]" },
    { id: 6, title: "CONSULTED", color: "bg-[#DD135D9E]" },
  ];

  // Fetch patients with procedures from consultation
  useEffect(() => {
    const fetchPatientsWithProcedures = async () => {
      try {
        setLoading(true);

        // Fetch all consultations
        const consultationsRes = await fetch(`${API_BASE}/consultations/`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!consultationsRes.ok) {
          throw new Error("Failed to fetch consultations");
        }

        const consultations = await consultationsRes.json();
        console.log("All consultations:", consultations);

        // Filter consultations that have OT Counselling
        const consultationsWithCounselling = consultations.filter(
          (consultation) =>
            consultation.ot_counsil &&
            Array.isArray(consultation.ot_counsil) &&
            consultation.ot_counsil.length > 0,
        );

        console.log(
          "Consultations with OT Counselling:",
          consultationsWithCounselling,
        );

        // Get unique patient IDs
        const uniquePatientIds = [
          ...new Set(
            consultationsWithCounselling
              .map((c) => c.patient_id)
              .filter((id) => id !== null && id !== undefined),
          ),
        ];

        // Fetch details for each patient
        const patientDetailsPromises = uniquePatientIds.map(
          async (patientId, index) => {
            try {
              // Fetch patient data
              const patientRes = await fetch(
                `${API_BASE}/patients/${patientId}`,
                {
                  headers: { Authorization: `Bearer ${token}` },
                },
              );
              if (!patientRes.ok) return null;
              const patient = await patientRes.json();

              // Find consultation for this patient
              const consultation = consultationsWithCounselling.find(
                (c) => c.patient_id === patientId,
              );

              // Fetch appointment data if available
              let appointment = null;
              if (consultation?.appointment_id) {
                try {
                  const appointmentRes = await fetch(
                    `${API_BASE}/appointments/${consultation.appointment_id}`,
                    {
                      headers: { Authorization: `Bearer ${token}` },
                    },
                  );
                  if (appointmentRes.ok) {
                    appointment = await appointmentRes.json();
                  }
                } catch (err) {
                  console.warn(
                    `Could not fetch appointment for patient ${patientId}`,
                  );
                }
              }

              // Fetch doctor name
              let doctorName = "N/A";
              if (appointment?.doctor_id) {
                try {
                  const doctorRes = await fetch(
                    `${API_BASE}/doctors/${appointment.doctor_id}`,
                    {
                      headers: { Authorization: `Bearer ${token}` },
                    },
                  );
                  if (doctorRes.ok) {
                    const doctor = await doctorRes.json();
                    doctorName = doctor.name || "N/A";
                  }
                } catch (err) {
                  console.warn(`Could not fetch doctor for appointment`);
                }
              }

              // Extract OT Counselling details
              const otCounsils = consultation.ot_counsil || [];
              const firstCounsil = otCounsils[0] || {};

              return {
                id: patientId,
                status: "pending",
                slno: (index + 1).toString(),
                uhid: patient.custom_id || patientId,
                name: patient.name || "N/A",
                eye: firstCounsil.eye || "Both",
                type: appointment?.patient_type || "OP",
                procedure: firstCounsil.procedure_name || "N/A",
                patienttype: appointment?.patient_type || "General",
                age: patient.age || "N/A",
                gender: patient.gender || "N/A",
                doctor: doctorName,
                time: appointment?.visitDate || "N/A",
                remarks: firstCounsil.remarks || "N/A",
                allProcedures: otCounsils,
                consultationId: consultation.id,
              };
            } catch (err) {
              console.error(`Error fetching patient ${patientId}:`, err);
              return null;
            }
          },
        );

        const patientsData = (await Promise.all(patientDetailsPromises)).filter(
          Boolean,
        );

        console.log("Final patient details:", patientsData);

        setPatientDetails(patientsData);

        // Update card counts
        const newCounts = [patientsData.length, 0, 0, 0, 0, 0];
        setCardsCount(newCounts);

        setLoading(false);
      } catch (err) {
        console.error("Error fetching patients with procedures:", err);
        setLoading(false);
      }
    };

    fetchPatientsWithProcedures();
  }, [API_BASE, token]);

  const handleSearch = () => {
    console.log("Searching:", {
      fromDate,
      toDate,
      searchName,
      procedureFilter,
    });
    setShowTable(true);
  };

  // Filter patients based on search criteria
  const filteredPatients = patientDetails
    .filter((patient) => {
      const matchesName = searchName
        ? patient.name.toLowerCase().includes(searchName.toLowerCase())
        : true;

      const matchesDate =
        fromDate && toDate
          ? new Date(patient.time) >= new Date(fromDate) &&
            new Date(patient.time) <= new Date(toDate)
          : true;

      const matchesProcedure =
        procedureFilter === "All" ? true : patient.type === procedureFilter;

      return matchesName && matchesDate && matchesProcedure;
    })
    .sort((a, b) => (b.id || 0) - (a.id || 0));

  // Reset page on filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [fromDate, toDate, searchName, procedureFilter]);

  const procedureOptions = ["All", "Procedure", "Surgery"];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-blue-600 text-xl">Loading patients...</div>
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* 🔹 Cards Section */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-14 justify-items-center">
        {cardsData.map((card, idx) => (
          <div key={card.id} className="w-full">
            <div
              className={`relative w-85 h-48 p-6 rounded-xl shadow cursor-pointer text-center text-black ${card.color}`}
              onClick={() => {
                if (cardsCount[idx] > 0) {
                  setShowTable(true);
                }
              }}
            >
              <div className="absolute top-2 right-2 w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-md">
                <FaArrowRight className="text-gray-700 text-sm" />
              </div>
              <h1 className="text-4xl font-bold mt-6">{cardsCount[idx]}</h1>
              <p className="mt-6 font-poppins text-3xl">{card.title}</p>
            </div>
          </div>
        ))}
      </div>

      {/* 🔹 Filter Row */}
      <div className="mt-8 grid grid-cols-1 sm:grid-cols-6 gap-6 items-end">
        <div>
          <label className="block text-sm font-poppins mb-1">From Date</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="w-full border rounded-full p-2"
          />
        </div>
        <div>
          <label className="block text-sm font-poppins mb-1">To Date</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="w-full border rounded-full p-2"
          />
        </div>
        <div>
          <label className="block text-sm font-poppins mb-1">
            Patient Name
          </label>
          <input
            type="text"
            placeholder="Search patient"
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
            className="w-full border rounded-full p-2"
          />
        </div>

        {/* 🔹 Procedure / Surgery Buttons */}
        <div className="flex gap-6 col-span-2">
          {procedureOptions.map((option) => (
            <button
              key={option}
              onClick={() => setProcedureFilter(option)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm ${
                procedureFilter === option
                  ? "bg-[#48D56D8F] text-white"
                  : "bg-[#48D56D8F] text-gray-700"
              }`}
            >
              <span className="w-3 h-3 rounded-full bg-white"></span>
              {option}
            </button>
          ))}
        </div>

        <div>
          <button
            onClick={handleSearch}
            className="w-full bg-green-500 text-white font-semibold p-2 rounded-lg hover:bg-green-600 transition"
          >
            Search
          </button>
        </div>
      </div>

      {/* 🔹 Table Section */}
      {showTable && (
        <div className="mt-10 bg-white p-8 rounded-lg shadow">
          {filteredPatients.length > 0 ? (
            <table
              className="w-full text-sm border-separate"
              style={{ borderSpacing: "0 10px" }}
            >
              <thead>
                <tr className="bg-[#000000C2] text-white text-left uppercase text-md rounded-lg font-poppins h-12">
                  <th className="px-2 py-1">Status</th>
                  <th className="px-2 py-1">SL.NO</th>
                  <th className="px-2 py-1">UHID</th>
                  <th className="px-2 py-1">Patient Name</th>
                  <th className="px-2 py-1">Eye</th>
                  <th className="px-2 py-1">Type</th>
                  <th className="px-2 py-1">Procedure</th>
                  <th className="px-2 py-1">Patient Type</th>
                  <th className="px-2 py-1">Age</th>
                  <th className="px-2 py-1">Gender</th>
                  <th className="px-2 py-1">Doctor</th>
                  <th className="px-2 py-1">Time</th>
                  <th className="px-2 py-1">Remarks</th>
                </tr>
              </thead>
              <tbody>
                {(() => {
                  const indexOfLastItem = currentPage * itemsPerPage;
                  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
                  const currentItems = filteredPatients.slice(
                    indexOfFirstItem,
                    indexOfLastItem,
                  );
                  const totalPages = Math.ceil(
                    filteredPatients.length / itemsPerPage,
                  );

                  return (
                    <>
                      {currentItems.map((p) => {
                        const statusLower = p.status.toLowerCase();
                        const rowColor =
                          statusLower === "pending"
                            ? "bg-yellow-200"
                            : statusLower === "approved"
                              ? "bg-green-200"
                              : "bg-gray-100";

                        return (
                          <tr
                            key={p.id}
                            className={`${rowColor} hover:bg-gray-50 cursor-pointer h-12`}
                            onClick={() =>
                              statusLower === "pending" &&
                              navigate("/SurgerySchedule", {
                                state: { patient: p },
                              })
                            }
                          >
                            <td className="px-2 py-1 capitalize">{p.status}</td>
                            <td className="px-2 py-1">{p.slno}</td>
                            <td className="px-2 py-1">{p.uhid}</td>
                            <td className="px-2 py-1">{p.name}</td>
                            <td className="px-2 py-1">{p.eye}</td>
                            <td className="px-2 py-1">{p.type}</td>
                            <td className="px-2 py-1">{p.procedure}</td>
                            <td className="px-2 py-1">{p.patienttype}</td>
                            <td className="px-2 py-1">{p.age}</td>
                            <td className="px-2 py-1">{p.gender}</td>
                            <td className="px-2 py-1">{p.doctor}</td>
                            <td className="px-2 py-1">{p.time}</td>
                            <td className="px-2 py-1">{p.remarks}</td>
                          </tr>
                        );
                      })}
                      {totalPages > 1 && (
                        <tr>
                          <td colSpan={13}>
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
          ) : (
            <div className="text-center py-8 text-gray-500">
              No patients found with the selected criteria
            </div>
          )}
        </div>
      )}
    </div>
  );
}
