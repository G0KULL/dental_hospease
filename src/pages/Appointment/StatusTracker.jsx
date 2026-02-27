import React, { useEffect, useState, useRef } from "react";

const DEFAULT_FLOW = [
  { code: "On Lounge", label: "On Lounge" },
  { code: "OPTOMETRY", label: "At Optometry" },
  { code: "CONSULTATION", label: "At Consultation" },
  { code: "COMPLETED", label: "Completed" },
];

const formatTime = (isoStr) => {
  if (!isoStr) return "--:--";
  try {
    return new Date(isoStr).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch (e) {
    return "--:--";
  }
};

export default function StatusTracker({
  appointmentId,
  apiBase,
  pollInterval = 5000,
}) {
  const API_BASE = apiBase || import.meta.env.VITE_API_BASE;
  const token = localStorage.getItem("token");
  const [statusData, setStatusData] = useState({
    status: "On Lounge",
    status_label: "On Lounge",
    timeline: [],
  });
  const mounted = useRef(true);

  const fetchStatus = async () => {
    if (!appointmentId) return;
    try {
      const res = await fetch(
        `${API_BASE}/appointments/${appointmentId}/status`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if (!res.ok) return;
      const data = await res.json();
      if (mounted.current) setStatusData(data);
    } catch (err) {
      console.error("StatusTracker fetch error:", err);
    }
  };

  useEffect(() => {
    mounted.current = true;
    fetchStatus();
    const id = setInterval(fetchStatus, pollInterval);
    return () => {
      mounted.current = false;
      clearInterval(id);
    };
  }, [appointmentId, API_BASE, pollInterval]);

  const timeline = Array.isArray(statusData.timeline)
    ? statusData.timeline
    : [];
  const currentCode = statusData.status || "On Lounge";

  // Helper → get timeline info for a step
  // Build a label->code map to handle entries that store labels instead of codes
  const LABEL_TO_CODE = DEFAULT_FLOW.reduce((m, s) => {
    m[s.label] = s.code;
    return m;
  }, {});

  const getStepInfo = (stepCode) => {
    return timeline.find((t) => {
      if (!t) return false;

      // canonicalize an entry to a status code
      let code = "";

      if (t.status_code) {
        code = String(t.status_code);
      } else if (t.status_label) {
        const mapped = LABEL_TO_CODE[String(t.status_label)];
        code = mapped || String(t.status_label);
      } else if (t.status) {
        const mapped = LABEL_TO_CODE[String(t.status)];
        code = mapped || String(t.status);
      }

      return code === stepCode;
    });
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between gap-4 mb-4">
        {/* ---- LOUNGE ---- */}
        {(() => {
          const info = getStepInfo("On Lounge");
          const active = currentCode === "On Lounge";
          const completed = currentCode !== "On Lounge";

          return (
            <div className="flex-1 text-center">
              <div
                className={`mt-2 text-sm ${active ? "text-green-700 font-semibold" : completed ? "text-gray-700" : "text-gray-500"}`}
              >
                On Lounge
                <div className="text-[10px] text-gray-500 mt-1 uppercase">
                  In: {formatTime(statusData.appointment_intime)}
                </div>
                {statusData.optometry_intime && (
                  <div className="text-[10px] text-gray-500 uppercase">
                    Out: {formatTime(statusData.optometry_intime)}
                  </div>
                )}
                {info?.time_taken_minutes && (
                  <div className="text-[10px] font-semibold text-green-700 mt-1">
                    Wait: {info.time_taken_minutes} min
                  </div>
                )}
              </div>
              <div
                className={`mx-auto w-10 h-10 rounded-full flex items-center justify-center font-bold mt-2 ${
                  active
                    ? "bg-green-500 text-white"
                    : completed
                      ? "bg-green-300 text-white"
                      : "bg-gray-300 text-gray-700"
                }`}
              >
                1
              </div>
            </div>
          );
        })()}

        {/* ---- OPTOMETRY ---- */}
        {(() => {
          const info = getStepInfo("OPTOMETRY");
          const active = currentCode === "OPTOMETRY";
          const completed = ["CONSULTATION", "COMPLETED"].includes(currentCode);

          return (
            <div className="flex-1 text-center">
              <div
                className={`mt-2 text-sm ${active ? "text-green-700 font-semibold" : completed ? "text-gray-700" : "text-gray-500"}`}
              >
                At Optometry
                {statusData.optometry_intime && (
                  <div className="text-[10px] text-gray-500 mt-1 uppercase">
                    In: {formatTime(statusData.optometry_intime)}
                  </div>
                )}
                {statusData.consultation_intime && (
                  <div className="text-[10px] text-gray-500 uppercase">
                    Out: {formatTime(statusData.consultation_intime)}
                  </div>
                )}
                {info?.time_taken_minutes && (
                  <div className="text-[10px] font-semibold text-green-700 mt-1">
                    Wait: {info.time_taken_minutes} min
                  </div>
                )}
              </div>
              <div
                className={`mx-auto w-10 h-10 rounded-full flex items-center justify-center font-bold mt-2 ${
                  active
                    ? "bg-green-500 text-white"
                    : completed
                      ? "bg-green-300 text-white"
                      : "bg-gray-300 text-gray-700"
                }`}
              >
                2
              </div>
            </div>
          );
        })()}

        {/* ---- CONSULTATION ---- */}
        {(() => {
          const info = getStepInfo("CONSULTATION");
          const active = currentCode === "CONSULTATION";
          const completed = ["COMPLETED"].includes(currentCode);

          return (
            <div className="flex-1 text-center">
              <div
                className={`mt-2 text-sm ${active ? "text-green-700 font-semibold" : completed ? "text-gray-700" : "text-gray-500"}`}
              >
                At Consultation
                {statusData.consultation_intime && (
                  <div className="text-[10px] text-gray-500 mt-1 uppercase">
                    In: {formatTime(statusData.consultation_intime)}
                  </div>
                )}
                {statusData.consultation_outtime && (
                  <div className="text-[10px] text-gray-500 uppercase">
                    Out: {formatTime(statusData.consultation_outtime)}
                  </div>
                )}
                {info?.time_taken_minutes && (
                  <div className="text-[10px] font-semibold text-green-700 mt-1">
                    Wait: {info.time_taken_minutes} min
                  </div>
                )}
              </div>
              <div
                className={`mx-auto w-10 h-10 rounded-full flex items-center justify-center font-bold mt-2 ${
                  active
                    ? "bg-green-500 text-white"
                    : completed
                      ? "bg-green-300 text-white"
                      : "bg-gray-300 text-gray-700"
                }`}
              >
                3
              </div>
            </div>
          );
        })()}

        {/* ---- COMPLETED ---- */}
        {(() => {
          const info = getStepInfo("COMPLETED");
          const active = currentCode === "COMPLETED";

          return (
            <div className="flex-1 text-center">
              <div
                className={`mt-2 text-sm ${active ? "text-green-700 font-semibold" : "text-gray-500"}`}
              >
                Completed
                {info?.timestamp && (
                  <div className="text-xs text-gray-600 mt-1">
                    {new Date(info.timestamp).toLocaleTimeString()}
                  </div>
                )}
                {info?.time_taken_minutes && (
                  <div className="text-xs text-gray-600">
                    {info.time_taken_minutes} min
                  </div>
                )}
              </div>
              <div
                className={`mx-auto w-10 h-10 rounded-full flex items-center justify-center font-bold mt-2 ${
                  active
                    ? "bg-green-500 text-white"
                    : "bg-gray-300 text-gray-700"
                }`}
              >
                4
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
