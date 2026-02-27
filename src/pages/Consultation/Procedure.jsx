// Procedure.jsx
import React, { useState, useEffect } from "react";
import subimg from "../assets/subima.png";

export default function Procedure({
  onClose,
  onDataChange,
  patientId,
  consultationId,
  patientData,
}) {
  const [selected, setSelected] = useState({});
  const [selectedList, setSelectedList] = useState([
    { procedure: "", eye: "", amount: "" },
  ]);
  const [doctorComments, setDoctorComments] = useState({ LE: "", RE: "" });
  const [surgeries, setSurgeries] = useState([]);
  const API_BASE = import.meta.env.VITE_API_BASE;

  // const STORAGE_KEY = "procedureState_v1";
  const STORAGE_KEY = `procedureState_v1_patient_${patientId}_consultation_${consultationId}`;

  const procedures = [
    "CATARACT - MATURE",
    "GLAUCOMA - OPEN ANGLE",
    "GLAUCOMA - ANGLECLOSURE",
    "STRABISMUS",
    "STRABISMUS – ESOTROPIA",
    "STRABISMUS – EXOTROPIA",
    "NEO VASCULARIZATION OF IRIS",
    "STRABISMUS – ACS",
    "STRABISMUS – IDS",
    "STRABISMUS – ICS",
  ];

  const normalize = (s = "") =>
    s.toString().trim().replace(/–|—/g, "-").replace(/\s+/g, " ").toLowerCase();

  const normalizedProcedures = procedures.map(normalize);

  // --- Utility functions ---
  const ensureBlankRow = (list) => {
    const hasBlank = list.some((r) => !r.procedure?.trim());
    const filled = list.filter((r) => r.procedure?.trim());
    return hasBlank
      ? [...filled, { procedure: "", eye: "", amount: "" }]
      : [...filled, { procedure: "", eye: "", amount: "" }];
  };

  const uniqueBottom = (list) => {
    const seen = new Set();
    return list.filter(({ procedure, eye }) => {
      const key = procedure ? `${normalize(procedure)}|${eye}` : "blank";
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  };

  const getEye = (sel, index) => {
    const r = sel[`${index}-right`];
    const l = sel[`${index}-left`];
    if (r && l) return "both";
    if (r) return "right";
    if (l) return "left";
    return "";
  };

  // --- Fetch surgeries on mount ---
  useEffect(() => {
    const fetchSurgeries = async () => {
      try {
        const res = await fetch(`${API_BASE}/procedure/surgeries`);
        const data = await res.json();
        setSurgeries(data);
      } catch (err) {
        console.warn("Failed to fetch surgeries:", err);
        setSurgeries([]);
      }
    };
    fetchSurgeries();
  }, []);

  // --- Load existing procedures if consultationId exists ---
  useEffect(() => {
    if (!consultationId) return;

    const fetchExisting = async () => {
      try {
        const res = await fetch(
          `${API_BASE}/procedure/by-consultation/${consultationId}`,
        );
        if (res.ok) {
          const data = await res.json();
          // Assuming data structure matches what selectedList expects
          if (data && data.length > 0) {
            const mapped = data.map((p) => ({
              procedure: p.name,
              eye: p.eye.toLowerCase(),
              amount: p.amount,
              id: p.id,
            }));
            setSelectedList(mapped);

            // Also need to update the 'selected' checkboxes (ticks)
            const nextSelected = {};
            mapped.forEach((m) => {
              const idx = procedures.findIndex(
                (p) => normalize(p) === normalize(m.procedure),
              );
              if (idx !== -1) {
                const eyeKeys =
                  m.eye === "both" ? ["right", "left", "both"] : [m.eye];
                eyeKeys.forEach((k) => (nextSelected[`${idx}-${k}`] = true));
              }
            });
            setSelected(nextSelected);
          }
        }
      } catch (err) {
        console.warn("Failed to fetch existing procedures:", err);
      }
    };
    fetchExisting();
  }, [consultationId]);

  // Sync with parent whenever localized state changes
  useEffect(() => {
    if (onDataChange && selectedList.length > 0) {
      const valid = selectedList.filter((x) => x.procedure?.trim());
      onDataChange({
        procedureList: valid.map((item) => ({
          name: item.procedure,
          eye: capitalizeEye(item.eye),
          remarks: item.remarks ?? null,
          amount: item.amount ?? null,
        })),
        doctorComments,
      });
    }
  }, [selectedList, doctorComments, onDataChange]);

  const capitalizeEye = (eye) => {
    if (!eye) return "";
    const lower = eye.toLowerCase();
    if (lower === "right") return "Right";
    if (lower === "left") return "Left";
    if (lower === "both") return "Both";
    return eye;
  };

  // --- Lookup amount from surgeries ---
  const lookupAmountFor = (procName, eyeVal) => {
    if (!procName || !eyeVal) return "";
    const norm = normalize(procName);
    const surgery = surgeries.find((s) => normalize(s.name) === norm);
    if (!surgery) return "";
    return eyeVal === "both"
      ? (surgery.bothEye ?? "")
      : (surgery.singleEye ?? "");
  };

  // --- Checkbox toggle ---
  const toggleCheck = (eye, index) => {
    const keyR = `${index}-right`;
    const keyL = `${index}-left`;
    const keyB = `${index}-both`;
    const proc = procedures[index];

    setSelected((prev) => {
      const next = { ...prev };
      if (eye === "both") {
        const val = !prev[keyB];
        next[keyR] = next[keyL] = next[keyB] = val;
      } else {
        next[`${index}-${eye}`] = !prev[`${index}-${eye}`];
        next[keyB] = next[keyR] && next[keyL];
      }

      setSelectedList((prevList) => {
        const norm = normalize(proc);
        const filtered = prevList.filter(
          (x) => normalize(x.procedure) !== norm,
        );
        const eyeVal = getEye(next, index);
        if (eyeVal) {
          const amount = lookupAmountFor(proc, eyeVal) ?? "";
          filtered.push({ procedure: proc, eye: eyeVal, amount });
        }
        return ensureBlankRow(uniqueBottom(filtered));
      });

      return next;
    });
  };

  const handleEdit = (i, field, val) => {
    setSelectedList((prev) => {
      const list = [...prev];
      list[i] = { ...list[i], [field]: val };

      const { procedure, eye } = list[i];
      const norm = normalize(procedure);
      const matchIndex = normalizedProcedures.findIndex((d) => d === norm);

      if (procedure && eye && matchIndex !== -1) {
        const lookedUpAmount = lookupAmountFor(procedure, eye);
        if (lookedUpAmount) list[i].amount = lookedUpAmount;

        setSelected((prevSelected) => {
          const next = { ...prevSelected };
          next[`${matchIndex}-right`] = false;
          next[`${matchIndex}-left`] = false;
          next[`${matchIndex}-both`] = false;

          if (eye === "both") {
            next[`${matchIndex}-right`] = true;
            next[`${matchIndex}-left`] = true;
            next[`${matchIndex}-both`] = true;
          } else if (eye === "right") next[`${matchIndex}-right`] = true;
          else if (eye === "left") next[`${matchIndex}-left`] = true;

          return next;
        });

        const cleaned = list.filter(
          (x, idx) => idx === i || normalize(x.procedure) !== norm,
        );
        return ensureBlankRow(uniqueBottom(cleaned));
      }

      return ensureBlankRow(uniqueBottom(list));
    });
  };

  // const handleReset = () => {
  //   setSelected({});
  //   setSelectedList([{ procedure: "", eye: "", amount: "" }]);
  //   setDoctorComments({ LE: "", RE: "" });
  //   localStorage.removeItem(STORAGE_KEY);
  // };

  const handleSubmit = async () => {
    const valid = selectedList.filter((x) => x.procedure?.trim());
    if (valid.length === 0) {
      if (onClose) onClose();
      return;
    }

    // Since we now submit everything at once in ExaminationDoc.jsx,
    // we don't need to call the API here.
    // We just ensure the parent has the data and close.

    if (onDataChange) {
      onDataChange({
        procedureList: valid.map((item) => ({
          name: item.procedure,
          eye: capitalizeEye(item.eye),
          amount: item.amount,
          remarks: item.remarks ?? "",
        })),
        doctorComments,
      });
    }

    // Save locally for UI state persistence (optional, matches legacy logic)
    const key = `procedureState_v1_patient_${patientId}_consultation_${consultationId}`;
    localStorage.setItem(
      key,
      JSON.stringify({ selected, selectedList, doctorComments }),
    );

    if (onClose) onClose();
  };

  useEffect(() => {
    if (onDataChange && selectedList.length > 0) {
      const valid = selectedList.filter((x) => x.procedure?.trim());
      if (valid.length > 0) {
        onDataChange({
          procedureList: valid.map((item) => ({
            name: item.procedure,
            eye: capitalizeEye(item.eye),
            remarks: item.remarks ?? null,
            amount: item.amount ?? null,
          })),
          doctorComments,
        });
      }
    }
  }, [selectedList, doctorComments, onDataChange]);

  return (
    <div className="bg-white mb-28 w-full rounded-2xl shadow-lg p-4 md:p-6 overflow-y-auto max-h-[90vh] relative">
      {/* Close */}
      <button
        onClick={onClose}
        className="absolute top-3 right-3 bg-red-500 text-white px-3 py-1.5 rounded-lg hover:bg-red-600 transition-colors z-10"
      >
        ✕
      </button>

      <h2 className="text-xl sm:text-2xl font-bold mb-4 uppercase text-center md:text-left">
        Procedure
      </h2>

      {/* PROCEDURE TABLE */}
      <div className="overflow-x-auto -mx-2 sm:mx-0">
        <div className="min-w-[500px] sm:min-w-full">
          <div className="grid grid-cols-4 gap-1 sm:gap-4 text-center mb-3">
            {["PROCEDURE", "RIGHT", "LEFT", "BOTH"].map((header, i) => (
              <div key={i} className="flex justify-center">
                <div className="px-2 sm:px-6 py-1.5 sm:py-2 font-semibold rounded-full bg-[#F7DACD] w-fit text-[10px] sm:text-base border border-orange-100 shadow-sm">
                  {header}
                </div>
              </div>
            ))}
          </div>

          <div className="divide-y divide-orange-50 border rounded-xl overflow-hidden shadow-sm">
            {procedures.map((proc, i) => (
              <div
                key={i}
                className={`grid grid-cols-4 items-center text-xs sm:text-sm md:text-base border-b border-orange-50 transition-colors hover:bg-[#FFF3EE] ${
                  selectedList.some(
                    (x) => normalize(x.procedure) === normalize(proc),
                  )
                    ? "bg-[#FFF8F5]"
                    : "bg-white"
                }`}
              >
                <div className="p-2 sm:p-4 text-left font-medium border-r border-orange-50">
                  {proc}
                </div>
                {["right", "left", "both"].map((eye) => (
                  <div key={eye} className="p-2 sm:p-4 flex justify-center">
                    <input
                      type="checkbox"
                      checked={!!selected[`${i}-${eye}`]}
                      onChange={() => toggleCheck(eye, i)}
                      className="w-4 h-4 sm:w-5 sm:h-5 accent-[#7E4363] cursor-pointer"
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SELECTED PROCEDURE */}
      <div className="p-1 sm:p-0 w-full mt-10">
        <h1 className="text-xl sm:text-2xl font-bold mb-4 flex items-center gap-2">
          <span className="w-8 h-8 rounded-full bg-[#7E4363] text-white flex items-center justify-center text-sm">
            ✓
          </span>
          Selected Procedure
        </h1>
        <div className="rounded-2xl bg-[#F7DACD] p-3 sm:p-6 space-y-3 sm:space-y-4 shadow-inner">
          {selectedList.map((item, idx) => (
            <div
              key={idx}
              className="bg-white/50 backdrop-blur-sm rounded-xl p-3 sm:p-4 border border-white/50 flex flex-col md:flex-row gap-3 sm:gap-4 items-end"
            >
              <div className="flex-[2] w-full">
                <h2 className="font-semibold mb-1.5 ml-1 text-sm sm:text-base text-gray-700">
                  Procedure Name
                </h2>
                <input
                  type="text"
                  placeholder="Enter procedure"
                  value={item.procedure}
                  onChange={(e) => handleEdit(idx, "procedure", e.target.value)}
                  className="w-full bg-white rounded-xl px-4 py-2.5 text-sm sm:text-base border border-orange-100 focus:ring-2 focus:ring-[#7E4363] outline-none shadow-sm transition-all"
                />
              </div>
              <div className="flex-1 w-full text-left">
                <h2 className="font-semibold mb-1.5 ml-1 text-sm sm:text-base text-gray-700">
                  Eye
                </h2>
                <select
                  value={item.eye}
                  onChange={(e) => handleEdit(idx, "eye", e.target.value)}
                  className="w-full bg-white rounded-xl px-4 py-2.5 text-sm sm:text-base border border-orange-100 focus:ring-2 focus:ring-[#7E4363] outline-none shadow-sm transition-all"
                >
                  <option value="">Select Eye</option>
                  <option value="right">Right</option>
                  <option value="left">Left</option>
                  <option value="both">Both</option>
                </select>
              </div>
              <div className="flex-1 w-full">
                <h2 className="font-semibold mb-1.5 ml-1 text-sm sm:text-base text-gray-700">
                  Amount
                </h2>
                <input
                  type="text"
                  placeholder="0.00"
                  value={item.amount}
                  onChange={(e) => handleEdit(idx, "amount", e.target.value)}
                  className="w-full bg-white rounded-xl px-4 py-2.5 text-sm sm:text-base border border-orange-100 focus:ring-2 focus:ring-[#7E4363] outline-none shadow-sm transition-all font-bold"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* DOCTOR COMMENTS */}
      <div className="mt-10 mb-8 w-full">
        <h1 className="font-bold mb-4 sm:mb-6 text-xl sm:text-2xl flex items-center gap-2">
          <span className="w-8 h-8 rounded-full bg-[#7E4363] text-white flex items-center justify-center text-sm">
            ✎
          </span>
          Doctor Comments
        </h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {["LE", "RE"].map((eye) => (
            <div key={eye} className="group">
              <p className="mb-2 font-bold text-sm sm:text-base text-[#7E4363] ml-1">
                {eye} Comments
              </p>
              <textarea
                value={doctorComments[eye]}
                onChange={(e) =>
                  setDoctorComments({
                    ...doctorComments,
                    [eye]: e.target.value,
                  })
                }
                className="h-[120px] sm:h-[150px] w-full bg-[#F7DACD] border border-orange-100 rounded-2xl p-4 text-sm sm:text-base focus:ring-2 focus:ring-[#7E4363] outline-none shadow-sm group-hover:shadow-md transition-all placeholder:text-gray-500"
                placeholder={`Enter procedure notes for ${eye === "LE" ? "Left" : "Right"} eye...`}
              />
            </div>
          ))}
        </div>
      </div>

      {/* BUTTONS */}
      <div className="flex flex-col sm:flex-row justify-center gap-4 sm:gap-6 mt-8 mb-10">
        {/* <button
          type="button"
          onClick={handleReset}
          className="bg-red-500 hover:bg-red-600 text-white font-semibold px-8 sm:px-10 py-2.5 sm:py-3 rounded-full shadow-md transition-colors text-sm sm:text-base"
        >
          Reset
        </button> */}
        <button
          type="button"
          onClick={handleSubmit}
          className="bg-green-600 hover:bg-green-700 text-white font-semibold px-8 sm:px-10 py-2.5 sm:py-3 rounded-full shadow-md transition-colors text-sm sm:text-base"
        >
          Save and Continue
        </button>
      </div>
    </div>
  );
}
