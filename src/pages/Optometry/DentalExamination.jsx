import React, { useState, useEffect } from "react";
import { useLocation, useParams, useNavigate } from "react-router-dom";
import ToothChart from "../Consultation/ToothChart";
import {
  Save,
  RotateCcw,
  FileText,
  Activity,
  History,
  User,
  ChevronLeft,
  AlertCircle,
  ClipboardCheck,
} from "lucide-react";
import Swal from "sweetalert2";

const DentalExamination = () => {
  const { id } = useParams();
  const location = useLocation();
  const navState = location.state || {};
  const navigate = useNavigate();
  const { appointment, viewOnly = false } = navState;

  const [activeTab, setActiveTab] = useState("Chief Complaint");
  const API_BASE = import.meta.env.VITE_API_BASE;

  const tabs = [
    { label: "Chief Complaint", icon: FileText },
    { label: "Dental Charting", icon: Activity },
    { label: "Medical History", icon: History },
  ];

  const [formData, setFormData] = useState({
    presenting_complaints: "",
    case_history: "",
    systemicIllness: "",
    allergies: "",
    tooth_data: {},
    clinical_notes: "",
    examinationId: null,
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!appointment) return;

    const fetchExamination = async () => {
      setLoading(true);
      const token = localStorage.getItem("token");
      try {
        const res = await fetch(
          `${API_BASE}/optometrys/by-appointment/${appointment.id}`,
          { headers: { Authorization: `Bearer ${token}` } },
        );
        if (res.ok) {
          const data = await res.json();
          setFormData({
            presenting_complaints: data.presenting_complaints || "",
            case_history: data.case_history || "",
            systemicIllness: data.systemicIllness || "",
            allergies: data.allergies || "",
            tooth_data: data.tooth_data ? JSON.parse(data.tooth_data) : {},
            clinical_notes: data.ref_remarks || "",
            examinationId: data.id,
          });
        }
      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchExamination();
  }, [appointment, API_BASE]);

  const handleSubmit = async () => {
    setLoading(true);
    const token = localStorage.getItem("token");
    try {
      const payload = {
        appointment_id: appointment.id,
        patient_id: appointment.patient_id,
        presenting_complaints: formData.presenting_complaints,
        case_history: formData.case_history,
        allergies: formData.allergies,
        tooth_data: JSON.stringify(formData.tooth_data),
        ref_remarks: formData.clinical_notes,
      };

      const isEdit = !!formData.examinationId;
      const url = isEdit
        ? `${API_BASE}/optometrys/${formData.examinationId}`
        : `${API_BASE}/optometrys/`;

      const res = await fetch(url, {
        method: isEdit ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        Swal.fire({
          title: "Examination Recorded",
          text: "Workflow updated successfully.",
          icon: "success",
          confirmButtonColor: "#0284c7",
        });
        navigate("/dental-worklist");
      }
    } catch (err) {
      Swal.fire("Error", "Critical system failure during save.", "error");
    } finally {
      setLoading(false);
    }
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "Chief Complaint":
        return (
          <div className="bg-[#eef6ff] rounded-3xl p-8 border border-blue-100 shadow-sm space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-slate-900 font-bold">
                  <AlertCircle className="w-4 h-4 text-sky-600" />
                  <span className="text-sm uppercase tracking-wider">
                    Presenting Complaints
                  </span>
                </div>
                <textarea
                  value={formData.presenting_complaints}
                  onChange={(e) =>
                    setFormData((p) => ({
                      ...p,
                      presenting_complaints: e.target.value,
                    }))
                  }
                  rows={8}
                  className="w-full p-5 bg-white border border-blue-100 rounded-2xl focus:ring-4 focus:ring-sky-100 outline-none transition-all text-slate-700 font-medium shadow-inner"
                  placeholder="Primary concerns reported by the patient..."
                />
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-slate-900 font-bold">
                  <FileText className="w-4 h-4 text-sky-600" />
                  <span className="text-sm uppercase tracking-wider">
                    Clinical Observations
                  </span>
                </div>
                <textarea
                  value={formData.clinical_notes}
                  onChange={(e) =>
                    setFormData((p) => ({
                      ...p,
                      clinical_notes: e.target.value,
                    }))
                  }
                  rows={8}
                  className="w-full p-5 bg-white border border-blue-100 rounded-2xl focus:ring-4 focus:ring-sky-100 outline-none transition-all text-slate-700 font-medium shadow-inner"
                  placeholder="Intra-oral examination findings and objective data..."
                />
              </div>
            </div>
          </div>
        );
      case "Dental Charting":
        return (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 bg-white p-6 rounded-3xl border border-blue-100 shadow-sm">
            <ToothChart
              data={formData.tooth_data}
              onChange={(newData) =>
                setFormData((prev) => ({ ...prev, tooth_data: newData }))
              }
            />
          </div>
        );
      case "Medical History":
        return (
          <div className="bg-[#eef6ff] rounded-3xl p-8 border border-blue-100 shadow-sm space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-slate-900 font-bold">
                  <History className="w-4 h-4 text-sky-600" />
                  <span className="text-sm uppercase tracking-wider">
                    Systemic Conditions
                  </span>
                </div>
                <textarea
                  value={formData.case_history}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, case_history: e.target.value }))
                  }
                  className="w-full p-5 bg-white border border-blue-100 rounded-2xl focus:ring-4 focus:ring-sky-100 outline-none transition-all text-slate-700 font-medium shadow-inner"
                  rows={6}
                  placeholder="Diabetes, Hypertension, or other systemic issues..."
                />
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-slate-900 font-bold">
                  <ClipboardCheck className="w-4 h-4 text-sky-600" />
                  <span className="text-sm uppercase tracking-wider">
                    Allergies & Risks
                  </span>
                </div>
                <textarea
                  value={formData.allergies}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, allergies: e.target.value }))
                  }
                  className="w-full p-5 bg-white border border-blue-100 rounded-2xl focus:ring-4 focus:ring-sky-100 outline-none transition-all text-slate-700 font-medium shadow-inner"
                  rows={6}
                  placeholder="Drug allergies, previous surgical complications..."
                />
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  if (!appointment)
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f0f7ff]">
        <div className="text-sky-400 font-bold animate-pulse text-xl">
          Initializing Medical Console...
        </div>
      </div>
    );

  return (
    <div className="min-h-screen bg-[#f0f7ff] pb-20">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 space-y-10">
        {/* Professional Clinical Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="p-3 bg-white border border-blue-100 rounded-2xl text-sky-400 hover:text-sky-600 hover:border-sky-300 transition-all shadow-sm"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
                Clinical Examination
              </h1>
              <div className="flex items-center gap-2 text-slate-400 text-sm font-medium mt-1">
                <span>Patient Diagnosis Phase</span>
                <span className="w-1 h-1 rounded-full bg-blue-300" />
                <span className="text-sky-600 font-bold">
                  Case #{appointment.id}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="px-10 py-4 bg-sky-600 text-white rounded-2xl font-bold hover:bg-sky-700 shadow-xl shadow-sky-100 transition-all flex items-center gap-2 group active:scale-95"
            >
              {loading ? (
                <RotateCcw className="w-5 h-5 animate-spin" />
              ) : (
                <Save className="w-5 h-5 group-hover:scale-110 transition-transform" />
              )}
              Finalize Examination
            </button>
          </div>
        </div>

        {/* Enterprise Patient Banner - Standard Blue */}
        <section className="bg-[#eef6ff] rounded-[2.5rem] border border-blue-100 shadow-sm overflow-hidden relative">
          <div className="absolute top-0 right-0 w-1/3 h-full bg-sky-50/30 pointer-events-none" />
          <div className="relative z-10 p-8 md:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-10">
            <div className="flex items-center gap-8">
              <div className="w-24 h-24 bg-sky-600 rounded-3xl flex items-center justify-center text-white text-4xl font-bold shadow-2xl shadow-sky-200">
                {appointment.fullName?.[0] || "P"}
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                  {appointment.fullName || "Unregistered Patient"}
                </h2>
                <div className="flex flex-wrap items-center gap-4 text-sm font-bold">
                  <span className="px-3 py-1 bg-white border border-blue-50 text-sky-700 rounded-lg shadow-sm">
                    {appointment.age} Yrs
                  </span>
                  <span className="px-3 py-1 bg-white border border-blue-50 text-sky-700 rounded-lg shadow-sm uppercase">
                    {appointment.gender}
                  </span>
                  <span className="text-sky-400 font-semibold tracking-wide">
                    MRN: {appointment.custom_id || "PENDING"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-8 items-center pr-4">
              <div className="flex flex-col border-l-2 border-blue-100 pl-6">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                  Session Type
                </span>
                <span className="text-sm font-bold text-slate-800">
                  {appointment.patient_type || "Standard Consultation"}
                </span>
              </div>
              <div className="flex flex-col border-l-2 border-blue-100 pl-6">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                  Clinic Status
                </span>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-sky-500 animate-pulse" />
                  <span className="text-sm font-bold text-sky-600">
                    IN TREATMENT AREA
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Functional Tabs Navigation */}
        <section className="space-y-8">
          <div className="flex items-center gap-1 p-1 bg-[#eef6ff] border border-blue-100 rounded-2xl shadow-sm w-fit">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.label;
              return (
                <button
                  key={tab.label}
                  onClick={() => setActiveTab(tab.label)}
                  className={`flex items-center gap-3 px-8 py-3.5 rounded-xl font-bold text-sm transition-all duration-300 ${
                    isActive
                      ? "bg-sky-600 text-white shadow-lg shadow-sky-100"
                      : "text-slate-500 hover:text-sky-600 hover:bg-white/50"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 ${isActive ? "text-white" : "text-sky-400"}`}
                  />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Module Interface */}
          <div className="min-h-[400px]">{renderTabContent()}</div>
        </section>
      </main>
    </div>
  );
};

export default DentalExamination;
