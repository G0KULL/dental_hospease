import React, { useRef, useState, useEffect } from "react";
import {
  Undo2,
  Trash2,
  Save,
  PenTool,
  Circle,
  Square,
  Minus,
  Eraser,
  CheckCircle,
  RefreshCw,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import Navbar2 from "../../components/Navbar2";
import SummaryView from "./SummaryView";
import Subima from "../assets/subima.png";

export default function Draw() {
  const navigate = useNavigate();
  const canvasRef = useRef(null);
  const [ctx, setCtx] = useState(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const [paths, setPaths] = useState([]);
  const [currentTool, setCurrentTool] = useState("pen");
  const [strokeColor, setStrokeColor] = useState("#000000");
  const [lineWidth, setLineWidth] = useState(2);
  const [tempImage, setTempImage] = useState(null);

  const [patientData, setPatientData] = useState(null);
  const [doctorName, setDoctorName] = useState("-");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);

  const location = useLocation();
  const navState = location.state || {};
  const appointmentInfo = navState.appointment;
  const examinationData = navState.examinationData || {};

  const API_BASE = import.meta.env.VITE_API_BASE;
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);

      if (!appointmentInfo?.id) {
        setError(
          "No appointment data found. Please navigate from a valid patient record.",
        );
        setLoading(false);
        return;
      }

      if (!token) {
        setError("Authentication token not found");
        setLoading(false);
        return;
      }

      try {
        setPatientData(appointmentInfo);

        // Fetch doctor name if not passed in state
        if (examinationData.doctorName) {
          setDoctorName(examinationData.doctorName);
        } else {
          const doctorId = appointmentInfo.doctor_id;
          if (doctorId) {
            const doctorRes = await fetch(`${API_BASE}/doctors/${doctorId}`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            if (doctorRes.ok) {
              const doctorData = await doctorRes.json();
              setDoctorName(doctorData.full_name || doctorData.name || "-");
            }
          }
        }
      } catch (err) {
        console.error("Error fetching data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [appointmentInfo, API_BASE, token, examinationData.doctorName]);

  // initialize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    context.lineCap = "round";
    context.lineJoin = "round";

    // Fill white background to avoid transparency issues
    context.fillStyle = "#FFFFFF";
    context.fillRect(0, 0, canvas.width, canvas.height);

    setCtx(context);

    // Load existing drawing if any
    const loadExisting = async () => {
      if (!appointmentInfo?.id) return;
      try {
        const consultRes = await fetch(`${API_BASE}/consultations/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (consultRes.ok) {
          const consultations = await consultRes.json();
          const existing = consultations.find(
            (c) => c.appointment_id === appointmentInfo.id,
          );
          if (existing && existing.drawing) {
            const img = new Image();
            img.onload = () => {
              context.drawImage(img, 0, 0);
              setPaths([
                context.getImageData(0, 0, canvas.width, canvas.height),
              ]);
            };
            img.src = existing.drawing;
          }
        }
      } catch (err) {
        console.error("Error loading drawing:", err);
      }
    };
    loadExisting();
  }, [appointmentInfo?.id, API_BASE, token]);

  // start drawing
  const handleMouseDown = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setStartPos({ x, y });
    setIsDrawing(true);

    if (currentTool === "pen" || currentTool === "eraser") {
      ctx.beginPath();
      ctx.moveTo(x, y);
    }

    // save current canvas image for shape preview
    if (["line", "rect", "circle"].includes(currentTool)) {
      const snapshot = ctx.getImageData(
        0,
        0,
        canvasRef.current.width,
        canvasRef.current.height,
      );
      setTempImage(snapshot);
    }
  };

  // drawing in progress
  const handleMouseMove = (e) => {
    if (!isDrawing) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = currentTool === "eraser" ? "#FFFFFF" : strokeColor;

    if (currentTool === "pen" || currentTool === "eraser") {
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.putImageData(tempImage, 0, 0);
      ctx.beginPath();
      if (currentTool === "line") {
        ctx.moveTo(startPos.x, startPos.y);
        ctx.lineTo(x, y);
      } else if (currentTool === "rect") {
        ctx.rect(startPos.x, startPos.y, x - startPos.x, y - startPos.y);
      } else if (currentTool === "circle") {
        const radius = Math.sqrt(
          Math.pow(x - startPos.x, 2) + Math.pow(y - startPos.y, 2),
        );
        ctx.arc(startPos.x, startPos.y, radius, 0, 2 * Math.PI);
      }
      ctx.stroke();
    }
  };

  // stop drawing
  const handleMouseUp = () => {
    if (isDrawing) {
      const snapshot = ctx.getImageData(
        0,
        0,
        canvasRef.current.width,
        canvasRef.current.height,
      );
      setPaths([...paths, snapshot]);
    }
    setIsDrawing(false);
  };

  // Undo
  const handleUndo = () => {
    if (paths.length === 0) return;
    const newPaths = paths.slice(0, -1);
    setPaths(newPaths);
    if (newPaths.length > 0) {
      ctx.putImageData(newPaths[newPaths.length - 1], 0, 0);
    } else {
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  };

  // Clear all
  const clearCanvas = () => {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    setPaths([]);
  };

  // Save as image
  const saveDrawing = () => {
    const image = canvasRef.current.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = image;
    link.download = `EyeDrawing_${new Date().toISOString()}.png`;
    link.click();
  };

  // Final Submit Handler
  const handleSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      const userId = parseInt(localStorage.getItem("user_id") || "0");
      if (!userId) throw new Error("Missing user ID");

      const drawingData = canvasRef.current.toDataURL("image/png");
      const consultationId = examinationData.consultationId;

      // Construct detailed consultation payload
      const consultationData = {
        patient_id: parseInt(patientData?.patient_id || patientData?.id),
        appointment_id: parseInt(patientData?.id),
        optometry_id: examinationData.latestOptometry?.id,
        user_id: userId,
        drawing: drawingData,
        intime: navState.intime || null,

        // Data from ExaminationDoc
        followup_date: examinationData.followUpData?.date || null,
        start_date:
          examinationData.followUpData?.startDate ||
          new Date().toISOString().split("T")[0],
        end_date:
          examinationData.followUpData?.endDate ||
          new Date().toISOString().split("T")[0],
        nextVisit: examinationData.followUpData?.nextVisit || null,

        extra_note: examinationData.extraNote || "",
        extra_options: examinationData.extraOptions
          ? Object.keys(examinationData.extraOptions).filter(
              (k) => examinationData.extraOptions[k],
            )
          : [],
        pog_data: examinationData.pogData || {},

        diagnosis: (examinationData.detailsData?.diagnosisList || []).map(
          (d) => ({
            condition: d.condition || "",
            eye: d.eye || "Both",
          }),
        ),
        dia_comments_le:
          examinationData.detailsData?.diagnosisComments?.LE || null,
        dia_comments_re:
          examinationData.detailsData?.diagnosisComments?.RE || null,

        procedure: (examinationData.detailsData?.procedureList || []).map(
          (p) => ({
            name: p.name || "",
            eye: p.eye || "Both",
            remarks: p.remarks || null,
          }),
        ),
        pro_comments_le:
          examinationData.detailsData?.procedureComments?.LE || null,
        pro_comments_re:
          examinationData.detailsData?.procedureComments?.RE || null,

        ot_counsil: (examinationData.detailsData?.otCounsellingList || []).map(
          (o) => ({
            procedure_name: o.procedure_name || "",
            eye: o.eye || "Both",
            remarks: o.remarks || null,
          }),
        ),

        medicines: examinationData.detailsData?.medicines || [],
        kit: examinationData.detailsData?.kit || null,
        instruction: examinationData.detailsData?.instruction || [],
      };

      let res;
      if (consultationId) {
        res = await fetch(`${API_BASE}/consultations/${consultationId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(consultationData),
        });
      } else {
        res = await fetch(`${API_BASE}/consultations/`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(consultationData),
        });
      }

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.detail || "Failed to save consultation");
      }

      const result = await res.json();

      // Update appointment status to COMPLETED
      try {
        await fetch(`${API_BASE}/appointments/${patientData?.id}/status`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: "COMPLETED" }),
        });
      } catch (statusError) {
        console.error("Failed to update appointment status:", statusError);
      }

      // Auto-create follow-up if date present
      if (examinationData.followUpData?.date) {
        // (Simplified logic for now, similar to ExaminationDoc)
        try {
          const followUpPayload = {
            patient_type: "Review",
            fullName: patientData.fullName,
            gender: patientData.gender,
            dob: patientData.dob,
            age: patientData.age,
            mobile: patientData.mobile,
            visitDate: examinationData.followUpData.date,
            registrationDate: new Date().toISOString().split("T")[0],
            doctor_id: patientData.doctor_id,
            patient_id: patientData.patient_id || patientData.id,
            company_id: patientData.company_id,
            status: "Expected",
          };
          await fetch(`${API_BASE}/appointments/`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(followUpPayload),
          });
        } catch (e) {
          console.error(e);
        }
      }

      setSubmittedData({
        consultation: { ...consultationData, id: result.id },
        patient: patientData,
        doctor: doctorName,
        optometry: examinationData.latestOptometry,
      });

      setShowPopup(true);
      setTimeout(() => {
        setShowPopup(false);
        setShowSummary(true);
      }, 2000);
    } catch (err) {
      alert(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const tools = [
    { name: "pen", icon: <PenTool size={18} />, label: "Pen" },
    { name: "line", icon: <Minus size={18} />, label: "Line" },
    { name: "rect", icon: <Square size={18} />, label: "Rect" },
    { name: "circle", icon: <Circle size={18} />, label: "Circle" },
    { name: "eraser", icon: <Eraser size={18} />, label: "Eraser" },
  ];

  const tabs = [
    { label: "Readings", path: "/reading" },
    { label: "Case History", path: "/CaseHistory" },
    { label: "Examination", path: "/examinationDoc" },
    { label: "Draw", path: "/Draw" },
  ];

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
      <div className="max-w-8xl mx-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#14416D]">
          Draw History
        </h2>

        {loading && (
          <div className="text-blue-600 font-semibold flex items-center gap-2">
            Loading patient data...
          </div>
        )}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            <p className="font-bold">Error</p>
            <p>{error}</p>
          </div>
        )}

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
                <span className="font-bold">Age:</span> {patientData.age || "-"}{" "}
                YEARS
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
        <div className="flex justify-start space-x-4 mb-6">
          {tabs.map((tab) => {
            const isActive =
              location.pathname.toLowerCase() === tab.path.toLowerCase();
            return (
              <p
                key={tab.label}
                onClick={() =>
                  navigate(tab.path, { state: navState || undefined })
                }
                className={`border px-8 py-2 rounded-full font-bold text-2xl cursor-pointer transition whitespace-nowrap
                ${isActive ? "bg-[#F7DACD] " : "hover:bg-[#F7DACD] "}`}
              >
                {tab.label}
              </p>
            );
          })}
        </div>

        {/* Drawing Panel */}
        <div className="p-4 sm:p-6 rounded-2xl space-y-4">
          <div className="flex flex-wrap items-center justify-between mb-4 gap-4">
            {/* Tools */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              {tools.map((tool) => (
                <button
                  key={tool.name}
                  onClick={() => setCurrentTool(tool.name)}
                  className={`flex items-center gap-1 px-3 py-2 rounded-md border ${
                    currentTool === tool.name
                      ? "bg-red-200 "
                      : "bg-white hover:bg-gray-100"
                  }`}
                >
                  {tool.icon}{" "}
                  <span className="hidden sm:inline text-sm">{tool.label}</span>
                </button>
              ))}
            </div>

            {/* Color and Line Width */}
            <div className="flex items-center gap-4">
              <label className="text-sm text-gray-700">Color:</label>
              <input
                type="color"
                value={strokeColor}
                onChange={(e) => setStrokeColor(e.target.value)}
                className="w-10 h-10 border rounded cursor-pointer"
              />

              <label className="text-sm text-gray-700">Width:</label>
              <input
                type="range"
                min="1"
                max="15"
                value={lineWidth}
                onChange={(e) => setLineWidth(Number(e.target.value))}
                className="cursor-pointer"
              />
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-2 sm:gap-3">
              <button
                onClick={handleUndo}
                className="px-3 py-2 bg-yellow-400 text-white rounded-lg hover:bg-yellow-500 flex items-center transition-colors"
              >
                <Undo2 size={18} className="mr-1" /> Undo
              </button>

              <button
                onClick={clearCanvas}
                className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 flex items-center transition-colors"
              >
                <Trash2 size={18} className="mr-1" /> Clear
              </button>

              <button
                onClick={saveDrawing}
                className="px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center transition-colors"
              >
                <Save size={18} className="mr-1" /> Save Image
              </button>
            </div>
          </div>

          {/* Canvas */}
          <div className="flex justify-center overflow-x-auto pb-4">
            <canvas
              ref={canvasRef}
              width={1000}
              height={600}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              className="border border-gray-400 rounded-xl bg-white shadow-lg cursor-crosshair max-w-full h-auto"
            />
          </div>

          {/* Main Submit Button */}
          <div className="flex justify-end mt-8">
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="px-8 py-3 bg-green-600 text-white rounded-lg flex items-center justify-center gap-2 hover:bg-green-700 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed text-lg font-bold shadow-xl shadow-green-200"
            >
              {isSubmitting ? (
                <>
                  {" "}
                  <RefreshCw className="animate-spin" /> SUBMITTING...{" "}
                </>
              ) : (
                <>
                  {" "}
                  {examinationData.consultationId
                    ? "UPDATE CONSULTATION"
                    : "SUBMIT CONSULTATION"}{" "}
                  <CheckCircle />{" "}
                </>
              )}
            </button>
          </div>
        </div>

        {/* Success Popup */}
        {showPopup && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl p-8 flex flex-col items-center max-w-sm w-full shadow-2xl animate-in zoom-in duration-300">
              <img
                src={Subima}
                alt="Success"
                className="w-40 h-40 mb-6 drop-shadow-xl"
              />
              <p className="text-2xl font-bold text-gray-800 text-center">
                {examinationData.consultationId
                  ? "Updated Successfully!"
                  : "Saved Successfully!"}
              </p>
              <div className="mt-4 flex gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce delay-100"></div>
                <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce delay-200"></div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
