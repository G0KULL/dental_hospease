import React, { useEffect, useState, useCallback } from "react";

export default function Diagnosis({ onClose, onDataChange, consultationId }) {
  const API_BASE = import.meta.env.VITE_API_BASE;
  const diagnoses = [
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

  const normalizedDiagnoses = diagnoses.map(normalize);

  const [selected, setSelected] = useState({});
  const [selectedList, setSelectedList] = useState([
    { diagnosis: "", eye: "" },
  ]);
  const [doctorComments, setDoctorComments] = useState({ LE: "", RE: "" });

  const ensureBlankRow = (list) => {
    const hasBlank = list.some((r) => !r.diagnosis?.trim());
    const filled = list.filter((r) => r.diagnosis?.trim());
    return hasBlank
      ? [...filled, { diagnosis: "", eye: "" }]
      : [...filled, { diagnosis: "", eye: "" }];
  };

  const uniqueBottom = (list) => {
    const seen = new Set();
    return list.filter(({ diagnosis, eye }) => {
      const key = diagnosis ? `${normalize(diagnosis)}|${eye}` : `blank`;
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

  const toggleCheck = (eye, index) => {
    const keyR = `${index}-right`,
      keyL = `${index}-left`,
      keyB = `${index}-both`;
    const diag = diagnoses[index];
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
        const norm = normalize(diag);
        const filtered = prevList.filter(
          (x) => normalize(x.diagnosis) !== norm,
        );
        const eyeVal = getEye(next, index);
        if (eyeVal) filtered.push({ diagnosis: diag, eye: eyeVal });
        return ensureBlankRow(uniqueBottom(filtered));
      });

      return next;
    });
  };

  const handleEdit = (i, field, val) => {
    setSelectedList((prev) => {
      const list = [...prev];
      list[i] = { ...list[i], [field]: val };

      const { diagnosis, eye } = list[i];
      const norm = normalize(diagnosis);
      const matchIndex = normalizedDiagnoses.findIndex((d) => d === norm);

      if (diagnosis && eye && matchIndex !== -1) {
        setSelected((prev) => {
          const next = { ...prev };
          next[`${matchIndex}-right`] =
            next[`${matchIndex}-left`] =
            next[`${matchIndex}-both`] =
              false;
          if (eye === "both")
            next[`${matchIndex}-right`] =
              next[`${matchIndex}-left`] =
              next[`${matchIndex}-both`] =
                true;
          else if (eye === "right") next[`${matchIndex}-right`] = true;
          else if (eye === "left") next[`${matchIndex}-left`] = true;
          return next;
        });

        const cleaned = list.filter(
          (x, idx) => idx === i || normalize(x.diagnosis) !== norm,
        );
        return ensureBlankRow(uniqueBottom(cleaned));
      }

      return ensureBlankRow(uniqueBottom(list));
    });
  };

  // --- Load existing data if consultationId exists ---
  useEffect(() => {
    if (!consultationId) return;

    const fetchExisting = async () => {
      try {
        const res = await fetch(
          `${API_BASE}/consultation/details/${consultationId}`,
        );
        if (res.ok) {
          const data = await res.json();
          if (data.diagnosis && data.diagnosis.length > 0) {
            const mapped = data.diagnosis.map((d) => ({
              diagnosis: d.condition,
              eye: d.eye.toLowerCase(),
            }));
            setSelectedList(ensureBlankRow(mapped));

            // Tick checkboxes
            const nextSelected = {};
            mapped.forEach((m) => {
              const idx = diagnoses.findIndex(
                (p) => normalize(p) === normalize(m.diagnosis),
              );
              if (idx !== -1) {
                const eyeKeys =
                  m.eye === "both" ? ["right", "left", "both"] : [m.eye];
                eyeKeys.forEach((k) => (nextSelected[`${idx}-${k}`] = true));
              }
            });
            setSelected(nextSelected);
          }
          if (data.diagnosis_comments) {
            setDoctorComments({
              LE: data.diagnosis_comments.LE || "",
              RE: data.diagnosis_comments.RE || "",
            });
          }
        }
      } catch (err) {
        console.warn("Failed to fetch existing diagnosis:", err);
      }
    };
    fetchExisting();
  }, [consultationId]);

  useEffect(() => {
    if (!consultationId) {
      setSelectedList((prev) => ensureBlankRow(uniqueBottom(prev)));
    }
  }, [consultationId]);

  // const handleReset = () => {
  //   setSelected({});
  //   setSelectedList([{ diagnosis: "", eye: "" }]);
  //   setDoctorComments({ LE: "", RE: "" });
  // };

  const capitalizeEye = (eye) => {
    if (!eye) return "";
    const lower = eye.toLowerCase();
    if (lower === "right") return "Right";
    if (lower === "left") return "Left";
    if (lower === "both") return "Both";
    return eye;
  };

  const handleSubmit = () => {
    const valid = selectedList.filter((x) => x.diagnosis?.trim());

    if (onDataChange) {
      const diagnosisList = valid.map((item) => ({
        condition: item.diagnosis || "",
        eye: capitalizeEye(item.eye),
      }));

      onDataChange({
        diagnosisList: diagnosisList,
        doctorComments: doctorComments,
      });
    }

    if (onClose) onClose();
  };

  // 🔥 FIX: Remove the infinite loop useEffect
  // Only notify parent on explicit user actions (Submit button)
  // OR use a debounced/memoized callback

  return (
    <div className="bg-white mb-20 w-full rounded-2xl shadow-lg p-4 sm:p-6 overflow-y-auto max-h-[90vh] relative">
      <button
        onClick={onClose}
        className="absolute top-3 right-3 sm:top-4 sm:right-4 bg-red-500 text-white px-3 py-1.5 rounded-lg hover:bg-red-600 transition-colors z-10"
      >
        ✕
      </button>

      <div className="w-full mx-auto p-2 sm:p-4">
        <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 uppercase text-center">
          Diagnosis (Selection Table)
        </h2>

        <div className="overflow-x-auto -mx-2 sm:mx-0">
          <div className="min-w-[500px] sm:min-w-full">
            <div className="grid grid-cols-4 gap-1 sm:gap-4 text-center mb-3">
              {["DIAGNOSIS", "RIGHT", "LEFT", "BOTH"].map((h) => (
                <div key={h} className="flex justify-center">
                  <div className="px-2 sm:px-6 py-1.5 sm:py-2 font-semibold rounded-full bg-[#F7DACD] w-fit text-[10px] sm:text-base border border-orange-100 shadow-sm">
                    {h}
                  </div>
                </div>
              ))}
            </div>

            <div className="divide-y divide-orange-50 border rounded-xl overflow-hidden shadow-sm">
              {diagnoses.map((diag, i) => (
                <div
                  key={i}
                  className={`grid grid-cols-4 items-center text-xs sm:text-sm transition-colors hover:bg-[#FFF3EE] ${
                    selectedList.some(
                      (x) => normalize(x.diagnosis) === normalize(diag),
                    )
                      ? "bg-[#FFF8F5]"
                      : "bg-white"
                  }`}
                >
                  <div className="p-2 sm:p-4 text-xs sm:text-base font-medium text-left border-r border-orange-50">
                    {diag}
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

        <div className="mt-8 sm:mt-12">
          <h1 className="text-xl sm:text-2xl font-bold mb-4 flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-[#7E4363] text-white flex items-center justify-center text-sm">
              ✓
            </span>
            SELECTED DIAGNOSIS
          </h1>
          <div className="rounded-2xl bg-[#F7DACD] p-3 sm:p-6 w-full space-y-3 sm:space-y-4 shadow-inner">
            {selectedList.map((item, idx) => (
              <div
                key={idx}
                className="bg-white/50 backdrop-blur-sm rounded-xl p-3 sm:p-4 border border-white/50 flex flex-col md:flex-row gap-3 sm:gap-4 items-end"
              >
                <div className="flex-[2] w-full">
                  <h2 className="font-semibold text-sm sm:text-base mb-1.5 ml-1 text-gray-700">
                    Diagnosis
                  </h2>
                  <input
                    type="text"
                    placeholder="Enter diagnosis name"
                    value={item.diagnosis}
                    onChange={(e) =>
                      handleEdit(idx, "diagnosis", e.target.value)
                    }
                    className="w-full bg-white rounded-xl px-4 py-2.5 text-sm sm:text-base border border-orange-100 focus:ring-2 focus:ring-[#7E4363] outline-none shadow-sm transition-all"
                  />
                </div>
                <div className="flex-1 w-full">
                  <h2 className="font-semibold text-sm sm:text-base mb-1.5 ml-1 text-gray-700">
                    Selected Eye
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
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 sm:mt-12">
          <h1 className="font-bold mb-4 sm:mb-6 text-xl sm:text-2xl flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-[#7E4363] text-white flex items-center justify-center text-sm">
              ✎
            </span>
            DOCTOR COMMENTS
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
                  placeholder={`Enter specialized comments for ${eye === "LE" ? "Left" : "Right"} eye...`}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-center gap-4 sm:gap-6 mt-8 sm:mt-10 mb-6 sm:mb-10">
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
    </div>
  );
}
