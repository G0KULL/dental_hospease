// ExaminationDoc.jsx
import React, { useState, useEffect, useCallback, useRef } from "react";
import { useReactToPrint } from "react-to-print";
import Subima from "../assets/subima.png";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Eye from "../Optometry/Eye";
import Pog from "../Optometry/Pog";
import FollowUp from "./FollowUp";
import Details from "./Details";
import { FiRefreshCw } from "react-icons/fi";
import { FaCheckCircle } from "react-icons/fa";
import Navbar2 from "../../components/Navbar2";
import SummaryView from "./SummaryView";

const ExaminationDoc = () => {
  const [showPopup, setShowPopup] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [patientData, setPatientData] = useState(null);
  const [doctorName, setDoctorName] = useState("-");
  const [latestOptometry, setLatestOptometry] = useState({});
  const [consultationId, setConsultationId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);

  const location = useLocation();
  const navigate = useNavigate();
  const navState = location.state || {};

  const [pogData, setPogData] = useState({});
  const [detailsData, setDetailsData] = useState({});
  const [followUpData, setFollowUpData] = useState({});

  const API_BASE = import.meta.env.VITE_API_BASE;
  const token = localStorage.getItem("token");

  const [medicineData, setMedicineData] = useState([]);

  // 🔥 FIXED — should NOT be inside handleSubmit
  const handleDetailsChange = useCallback((data) => {
    setDetailsData(data);
  }, []);

  // EXTRA fields
  const [extraNote, setExtraNote] = useState("");
  const [extraOptions, setExtraOptions] = useState({
    Glass: false,
    Polycarbonate: false,
    "CR 39": false,
    Unifocal: false,
    "D'Bifocal": false,
    Kryptok: false,
    Progressive: false,
    "Office Lens": false,
    Tint: false,
    Photochromic: false,
    ARC: false,
    Polarised: false,
  });

  const extractPogFromOptometry = (optometry) => {
    if (!optometry) return {};

    const pogKeys = [
      "od_Distant_sph",
      "od_Distant_cyl",
      "od_Distant_axis",
      "od_Distant_pg",
      "od_Near_sph",
      "od_Near_cyl",
      "od_Near_axis",
      "od_Near_pg",
      "os_Distant_sph",
      "os_Distant_cyl",
      "os_Distant_axis",
      "os_Distant_pg",
      "os_Near_sph",
      "os_Near_cyl",
      "os_Near_axis",
      "os_Near_pg",
      "pg_remarks",
      "loadLastPG",
      "clear",
      "duration",
    ];

    return pogKeys.reduce((acc, key) => {
      acc[key] = optometry[key] ?? "";
      return acc;
    }, {});
  };

  const tabs = [
    { label: "Readings", path: "/reading" },
    { label: "Case History", path: "/CaseHistory" },
    { label: "Examination", path: "/examinationDoc" },
    { label: "Draw", path: "/Draw" },
  ];

  // Check consultation
  const checkExistingConsultation = async (appointmentId) => {
    try {
      const res = await fetch(`${API_BASE}/consultations/`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) return null;

      const consultations = await res.json();
      return (
        consultations.find((c) => c.appointment_id === appointmentId) || null
      );
    } catch (err) {
      return null;
    }
  };

  useEffect(() => {
    if (latestOptometry) {
      setPogData(extractPogFromOptometry(latestOptometry));
    }
  }, [latestOptometry]);

  // ---------------------------
  // SUBMIT HANDLER (Simplified, now moved to Draw.jsx mostly)
  // ---------------------------
  const handleSubmit = async (e) => {
    e.preventDefault();
    // Redirect logic
  };

  // ---------------------------
  // FETCH PATIENT DATA
  // ---------------------------
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const appointment = navState.appointment;
        if (!appointment) throw new Error("No appointment data found");

        // check consultation
        const existing = await checkExistingConsultation(appointment.id);
        if (existing) {
          setConsultationId(existing.id);

          // Pre-populate detailsData with existing consultation nested records
          const details = {
            diagnosisList: (existing.diagnosis || []).map((d) => ({
              condition: d.condition,
              eye: d.eye,
            })),
            diagnosisComments: {
              LE: existing.dia_comments_le || "",
              RE: existing.dia_comments_re || "",
            },
            procedureList: (existing.procedure || []).map((p) => ({
              name: p.name,
              eye: p.eye,
              remarks: p.remarks,
              amount: p.amount,
            })),
            procedureComments: {
              LE: existing.pro_comments_le || "",
              RE: existing.pro_comments_re || "",
            },
            otCounsellingList: (existing.ot_counsil || []).map((o) => ({
              procedure_name: o.procedure_name,
              eye: o.eye,
              remarks: o.remarks,
            })),
            medicines: existing.medicines || [],
            kit: existing.kit || null,
            instruction: existing.instruction || [],
          };
          setDetailsData(details);
          if (existing.extra_note) setExtraNote(existing.extra_note);
          if (existing.followup_date)
            setFollowUpData((prev) => ({
              ...prev,
              date: existing.followup_date,
            }));
        }

        // fetch optometry
        let optometryRecord = null;

        if (appointment.id) {
          try {
            const optoRes = await fetch(
              `${API_BASE}/optometrys/by-appointment/${appointment.id}`,
              {
                headers: { Authorization: `Bearer ${token}` },
              },
            );
            if (optoRes.ok) optometryRecord = await optoRes.json();
          } catch {
            console.log("No optometry found by appointment_id");
          }
        }

        if (!optometryRecord && (appointment.patient_id || appointment.id)) {
          const patientId = appointment.patient_id || appointment.id;
          try {
            const optoRes = await fetch(`${API_BASE}/optometrys/`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            if (optoRes.ok) {
              const optoList = await optoRes.json();
              if (Array.isArray(optoList) && optoList.length > 0) {
                const patientOptometry = optoList
                  .filter((o) => o.patient_id === patientId)
                  .sort((a, b) => (b.id || 0) - (a.id || 0));
                if (patientOptometry.length > 0)
                  optometryRecord = patientOptometry[0];
              }
            }
          } catch {
            console.log("No optometry found by patient_id");
          }
        }

        if (optometryRecord) {
          setLatestOptometry(optometryRecord);
        } else {
          setLatestOptometry({});
        }

        // Fetch full patient data to get images
        if (appointment.patient_id) {
          try {
            const pRes = await fetch(
              `${API_BASE}/patients/${appointment.patient_id}`,
              {
                headers: { Authorization: `Bearer ${token}` },
              },
            );
            if (pRes.ok) {
              const fullPatient = await pRes.json();
              setPatientData({ ...appointment, ...fullPatient });
            } else {
              setPatientData(appointment);
            }
          } catch {
            setPatientData(appointment);
          }
        } else {
          setPatientData(appointment);
        }

        if (appointment.doctor_id) {
          const d = await fetch(
            `${API_BASE}/doctors/${appointment.doctor_id}`,
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          );
          if (d.ok) {
            const doctor = await d.json();
            setDoctorName(doctor.name || "-");
          }
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [location.state]);

  // ---------------------------
  // UI RENDER
  // ---------------------------

  if (loading)
    return (
      <div className="text-blue-600 flex items-center justify-center h-screen">
        Loading… <FiRefreshCw className="animate-spin ml-2" />
      </div>
    );

  if (error)
    return (
      <div className="text-red-600 flex items-center justify-center h-screen">
        Error: {error}
      </div>
    );

  if (showSummary && submittedData) {
    return (
      <SummaryView
        data={submittedData}
        onClose={() => navigate("/Consultation")}
      />
    );
  }

  return (
    <div>
      <Navbar2 />
      <form onSubmit={handleSubmit}>
        <div className="max-w-8xl mx-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#14416D]">
            Examination
          </h2>

          {/* Patient Card */}
          {patientData && (
            <div className="bg-[#F7DACD] rounded-xl p-6 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2 font-medium text-2xl w-full md:w-2/3">
                <p>
                  <span className="font-bold">Name:</span>{" "}
                  {patientData.fullName ||
                    patientData.full_name ||
                    patientData.name ||
                    "-"}
                </p>
                <p>
                  <span className="font-bold">Age:</span>{" "}
                  {patientData.age || "-"} YEARS
                </p>
                <p>
                  <span className="font-bold">Gender:</span>{" "}
                  {patientData.gender || "-"}
                </p>
                <p>
                  <span className="font-bold">MR Number:</span>{" "}
                  {patientData.custom_id || patientData.id || "-"}
                </p>
                <p>
                  <span className="font-bold">Visit Type:</span>{" "}
                  {patientData.patient_type || "GENERAL CONSULTATION"}
                </p>
                <p>
                  <span className="font-bold">Doctor:</span> {doctorName}
                </p>
              </div>
            </div>
          )}

          {/* Tabs */}
          <div className="flex justify-start space-x-4">
            {tabs.map((tab) => {
              const isActive =
                location.pathname.toLowerCase() === tab.path.toLowerCase();
              return (
                <p
                  key={tab.label}
                  onClick={() => navigate(tab.path, { state: navState })}
                  className={`border px-8 py-2 rounded-full font-bold text-2xl cursor-pointer transition whitespace-nowrap
                  ${isActive ? "bg-[#F7DACD] " : "hover:bg-[#F7DACD] "}`}
                >
                  {tab.label}
                </p>
              );
            })}
          </div>

          {/* Eye Section */}
          <Eye data={latestOptometry} onChange={setLatestOptometry} />

          {/* POG */}
          <Pog data={pogData} onChange={setPogData} />

          {/* Extra Note + Options */}
          <div>
            <label className="font-semibold text-sm sm:text-base">
              Extra Note
            </label>
            <textarea
              className="border p-2 sm:p-3 w-full rounded-lg mt-2 text-sm sm:text-base focus:ring-2 focus:ring-[#7E4363] outline-none"
              value={extraNote}
              onChange={(e) => setExtraNote(e.target.value)}
              rows="3"
              placeholder="Enter any additional notes..."
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3 mt-3 sm:mt-4">
              {Object.keys(extraOptions).map((opt) => (
                <label
                  key={opt}
                  className="flex gap-2 items-center text-sm sm:text-base cursor-pointer hover:bg-gray-50 p-2 rounded"
                >
                  <input
                    type="checkbox"
                    checked={extraOptions[opt]}
                    onChange={(e) =>
                      setExtraOptions((prev) => ({
                        ...prev,
                        [opt]: e.target.checked,
                      }))
                    }
                    className="w-4 h-4 accent-green-600 cursor-pointer"
                  />
                  {opt}
                </label>
              ))}
            </div>
          </div>

          {/* Details */}
          <Details
            onChange={handleDetailsChange}
            consultationId={consultationId}
            patientData={patientData}
            initialData={detailsData}
          />

          {/* Follow Up */}
          <FollowUp onChange={(data) => setFollowUpData(data)} />

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row justify-end gap-3 sm:gap-4 mt-6 sm:mt-8">
            <button
              type="button"
              onClick={() =>
                navigate("/Draw", {
                  state: {
                    ...navState,
                    examinationData: {
                      pogData,
                      detailsData,
                      followUpData,
                      extraNote,
                      extraOptions,
                      latestOptometry,
                      consultationId,
                      doctorName,
                    },
                  },
                })
              }
              className="px-6 sm:px-8 py-2.5 sm:py-3 bg-blue-600 text-white rounded-lg flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors text-sm sm:text-base font-semibold"
            >
              Continue to Draw page
            </button>
          </div>

          {/* Popup */}
          {showPopup && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-lg p-6 sm:p-8 relative flex flex-col items-center max-w-md w-full shadow-2xl">
                <img
                  src={Subima}
                  alt="Success"
                  className="w-32 h-32 sm:w-40 sm:h-40 mb-4"
                />
                <p className="text-lg sm:text-xl font-semibold mb-4 text-green-600 text-center">
                  {consultationId
                    ? "Consultation Updated Successfully!"
                    : "Consultation Created Successfully!"}
                </p>
              </div>
            </div>
          )}
        </div>
      </form>
    </div>
  );
};

export default ExaminationDoc;
