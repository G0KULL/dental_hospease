import React, { useState, useEffect } from "react";
import { Check, RefreshCcw } from "lucide-react";
import subima from "../assets/subima.png";

export default function OTCounselling({ onClose, onDataChange }) {
  const [selected, setSelected] = useState({});
  const [adviceData, setAdviceData] = useState([{ advice: "", eye: "" }]);

  // Sample procedures for OT counselling
  const procedures = [
    "CATARACT SURGERY",
    "GLAUCOMA SURGERY",
    "STRABISMUS CORRECTION",
    "LENS IMPLANT",
    "CORNEAL TRANSPLANT",
    "RETINAL DETACHMENT",
  ];

  const defaultAdviceMap = {
    "CATARACT SURGERY": "Cataract surgery advised",
    "GLAUCOMA SURGERY": "Glaucoma surgery advised",
    "STRABISMUS CORRECTION": "Strabismus correction advised",
    "LENS IMPLANT": "Lens implant procedure advised",
    "CORNEAL TRANSPLANT": "Corneal transplant advised",
    "RETINAL DETACHMENT": "Retinal detachment surgery advised",
  };

  // Toggle checkboxes
  const toggleCheck = (eye, index) => {
    if (eye === "both") {
      setSelected((prev) => {
        const isChecked = !(prev[`${index}-right`] && prev[`${index}-left`]);
        return {
          ...prev,
          [`${index}-right`]: isChecked,
          [`${index}-left`]: isChecked,
        };
      });
    } else {
      setSelected((prev) => ({
        ...prev,
        [`${index}-${eye}`]: !prev[`${index}-${eye}`],
      }));
    }
  };

  // Handle advice field changes
  const handleAdviceChange = (index, field, value) => {
    const updated = [...adviceData];
    updated[index][field] = value;
    setAdviceData(updated);
  };

  // Add new advice row
  const addAdviceRow = () => {
    setAdviceData([...adviceData, { advice: "", eye: "" }]);
  };

  // Helper to capitalize eye value
  const capitalizeEye = (eye) => {
    if (!eye) return "";
    const lower = eye.toLowerCase();
    if (lower === "right" || lower === "re") return "Right";
    if (lower === "left" || lower === "le") return "Left";
    if (lower === "both") return "Both";
    return eye; // fallback
  };

  // Submit → closing modal and passing data up
  const handleSubmit = () => {
    // Build OT counselling list from selected procedures and advice
    const otCounsellingList = [];

    // Add selected procedures
    procedures.forEach((proc, i) => {
      if (selected[`${i}-right`] || selected[`${i}-left`]) {
        let eye = "Both";
        if (selected[`${i}-right`] && !selected[`${i}-left`]) eye = "Right";
        if (!selected[`${i}-right`] && selected[`${i}-left`]) eye = "Left";

        otCounsellingList.push({
          procedure_name: proc,
          eye: eye,
          remarks: null,
          consent: null,
        });
      }
    });

    // Add advice items
    adviceData.forEach((item) => {
      if (item.advice?.trim()) {
        otCounsellingList.push({
          procedure_name: item.advice,
          eye: capitalizeEye(item.eye),
          remarks: null,
          consent: null,
        });
      }
    });

    // Notify parent
    if (onDataChange) {
      onDataChange({
        otCounsellingList: otCounsellingList,
      });
    }

    if (onClose) onClose();
  };

  // // Reset → clear selections and history
  // const handleReset = () => {
  //   setSelected({});
  //   setAdviceData([{ advice: "", eye: "" }]);
  // };

  // Also notify parent when data changes (optional - for real-time updates)
  useEffect(() => {
    if (onDataChange) {
      const otCounsellingList = [];

      // Add selected procedures
      procedures.forEach((proc, i) => {
        if (selected[`${i}-right`] || selected[`${i}-left`]) {
          let eye = "Both";
          if (selected[`${i}-right`] && !selected[`${i}-left`]) eye = "Right";
          if (!selected[`${i}-right`] && selected[`${i}-left`]) eye = "Left";

          otCounsellingList.push({
            procedure_name: proc,
            eye: eye,
            remarks: null,
            consent: null,
          });
        }
      });

      // Add advice items
      adviceData.forEach((item) => {
        if (item.advice?.trim()) {
          otCounsellingList.push({
            procedure_name: item.advice,
            eye: capitalizeEye(item.eye),
            remarks: null,
            consent: null,
          });
        }
      });

      if (otCounsellingList.length > 0) {
        onDataChange({
          otCounsellingList: otCounsellingList,
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, adviceData, onDataChange]);

  useEffect(() => {
    const autoAdvice = [];

    procedures.forEach((proc, i) => {
      let eye = null;

      const right = selected[`${i}-right`];
      const left = selected[`${i}-left`];

      if (right && left) eye = "Both";
      else if (right) eye = "Right";
      else if (left) eye = "Left";

      if (eye) {
        autoAdvice.push({
          advice: defaultAdviceMap[proc],
          eye: eye,
          auto: true,
        });
      }
    });

    // Keep manual advice rows (those without auto flag)
    const manualAdvice = adviceData.filter((a) => !a.auto);

    setAdviceData([...autoAdvice, ...manualAdvice]);
  }, [selected]);

  return (
    <div className="bg-white w-full rounded-2xl shadow-lg p-4 sm:p-6 overflow-y-auto max-h-[85vh] pb-20 relative">
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-3 right-3 sm:top-4 sm:right-4 bg-red-500 text-white px-3 py-1.5 rounded-lg hover:bg-red-600 transition-colors z-10"
      >
        ✕
      </button>

      {/* Title */}
      <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 uppercase text-center sm:text-left">
        OT Counselling
      </h2>

      {/* Responsive Procedure Section */}
      <div className="overflow-x-auto -mx-2 sm:mx-0">
        <div className="min-w-[500px] sm:min-w-full">
          {/* Header Row */}
          <div className="grid grid-cols-4 gap-1 sm:gap-4 text-center mb-3">
            {["PROCEDURE", "RIGHT", "LEFT", "BOTH"].map((header, i) => (
              <div key={i} className="flex justify-center">
                <div className="font-semibold bg-[#F7DACD] py-1.5 sm:py-2 px-2 sm:px-6 rounded-full w-fit text-[10px] sm:text-base border border-orange-100 shadow-sm">
                  {header}
                </div>
              </div>
            ))}
          </div>

          {/* Procedure Rows */}
          <div className="divide-y divide-orange-50 border rounded-xl overflow-hidden shadow-sm">
            {procedures.map((proc, i) => (
              <div
                key={i}
                className="grid grid-cols-4 text-xs sm:text-sm items-center transition-colors hover:bg-[#FFF3EE]"
              >
                <div className="p-2 sm:p-4 text-left text-gray-800 font-medium border-r border-orange-50">
                  {proc}
                </div>

                <div className="p-2 sm:p-4 flex justify-center">
                  <input
                    type="checkbox"
                    checked={selected[`${i}-right`] || false}
                    onChange={() => toggleCheck("right", i)}
                    className="w-4 h-4 sm:w-5 sm:h-5 accent-[#7E4363] cursor-pointer"
                  />
                </div>

                <div className="p-2 sm:p-4 flex justify-center">
                  <input
                    type="checkbox"
                    checked={selected[`${i}-left`] || false}
                    onChange={() => toggleCheck("left", i)}
                    className="w-4 h-4 sm:w-5 sm:h-5 accent-[#7E4363] cursor-pointer"
                  />
                </div>

                <div className="p-2 sm:p-4 flex justify-center">
                  <input
                    type="checkbox"
                    checked={
                      (selected[`${i}-right`] && selected[`${i}-left`]) || false
                    }
                    onChange={() => toggleCheck("both", i)}
                    className="w-4 h-4 sm:w-5 sm:h-5 accent-[#7E4363] cursor-pointer"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Advice Section */}
      <div className="mt-10 sm:mt-12 relative">
        <h1 className="text-xl sm:text-2xl font-bold mb-4 flex items-center gap-2 text-gray-800">
          <span className="w-8 h-8 rounded-full bg-[#7E4363] text-white flex items-center justify-center text-sm">
            ✓
          </span>
          CURRENT ADVICES
        </h1>

        <div className="bg-[#F7DACD] p-3 sm:p-6 rounded-2xl shadow-inner">
          <div className="grid grid-cols-2 text-base sm:text-lg font-bold text-[#7E4363] mb-4 ml-2">
            <p>ADVICE</p>
            <p className="text-right mr-4">EYE</p>
          </div>

          <div className="space-y-3 sm:space-y-4">
            {adviceData.map((item, i) => (
              <div
                key={i}
                className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 items-center bg-white/50 backdrop-blur-sm p-3 sm:p-4 rounded-xl border border-white/50"
              >
                <div className="flex flex-col gap-1">
                  <span className="sm:hidden font-semibold text-xs text-gray-600 ml-2">
                    Advice
                  </span>
                  <input
                    type="text"
                    disabled={item.auto}
                    placeholder="Enter explicit advice"
                    value={item.advice}
                    onChange={(e) =>
                      !item.auto &&
                      handleAdviceChange(i, "advice", e.target.value)
                    }
                    className={`bg-white rounded-xl px-4 py-2.5 shadow-sm text-sm sm:text-base border border-orange-100 focus:ring-2 focus:ring-[#7E4363] outline-none transition-all
                      ${item.auto ? "opacity-75 cursor-not-allowed bg-orange-50/50" : ""}`}
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <span className="sm:hidden font-semibold text-xs text-gray-600 ml-2">
                    Eye
                  </span>
                  <input
                    type="text"
                    disabled={item.auto}
                    placeholder="e.g. Both"
                    value={item.eye}
                    onChange={(e) =>
                      !item.auto && handleAdviceChange(i, "eye", e.target.value)
                    }
                    className={`bg-white rounded-xl px-4 py-2.5 shadow-sm text-sm sm:text-base text-right border border-orange-100 focus:ring-2 focus:ring-[#7E4363] outline-none transition-all
                      ${item.auto ? "opacity-75 cursor-not-allowed bg-orange-50/50" : ""}`}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Add Button */}
          <div className="flex justify-end mt-4 sm:mt-6">
            <button
              onClick={addAdviceRow}
              className="bg-[#7E4363] text-white px-6 py-2.5 rounded-full font-semibold shadow-md hover:bg-[#6a3553] transition-all text-sm sm:text-base flex items-center gap-2"
            >
              <span>+</span> Add Custom Advice
            </button>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row justify-center gap-4 sm:gap-6 mt-8 mb-10">
        {/* <button
          type="button"
          onClick={handleReset}
          className="flex items-center justify-center gap-2 bg-red-500 text-white px-6 sm:px-8 py-2.5 rounded-full hover:bg-red-600 transition-colors text-sm sm:text-base"
        >
          <RefreshCcw size={18} /> Reset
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
