import React, { useState } from "react";
import { Info } from "lucide-react";

const teethUpper = Array.from({ length: 16 }, (_, i) => 18 - i); // 18 to 11, 21 to 28
const teethLower = Array.from({ length: 16 }, (_, i) => 48 - i); // 48 to 41, 31 to 38

const Tooth = ({ number, status, onClick }) => {
  const getStatusColor = (s) => {
    switch (s) {
      case "Decayed":
        return "bg-red-500 text-white";
      case "Filled":
        return "bg-blue-500 text-white";
      case "Missing":
        return "bg-gray-300 text-gray-500";
      case "Crowned":
        return "bg-yellow-500 text-white";
      default:
        return "bg-white text-slate-700 border-slate-200 hover:border-blue-400";
    }
  };

  return (
    <button
      onClick={() => onClick(number)}
      className={`w-10 h-12 flex flex-col items-center justify-center rounded-lg border-2 transition-all ${getStatusColor(status)} shadow-sm`}
    >
      <span className="text-[10px] font-bold opacity-70 mb-1">{number}</span>
      <div className="w-5 h-5 border-2 border-current opacity-30 rounded-full" />
    </button>
  );
};

export default function ToothChart({ data, onChange }) {
  const [selectedTooth, setSelectedTooth] = useState(null);

  const handleToothClick = (number) => {
    setSelectedTooth(number);
  };

  const updateStatus = (status) => {
    if (selectedTooth) {
      onChange({ ...data, [selectedTooth]: status });
      setSelectedTooth(null);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h3 className="text-xl font-bold text-slate-900">Dental Charting</h3>
          <p className="text-slate-500 text-sm">
            Select a tooth to update its clinical status
          </p>
        </div>
        <div className="flex gap-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <span className="text-xs font-semibold text-slate-600">
              Decayed
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-500" />
            <span className="text-xs font-semibold text-slate-600">Filled</span>
          </div>
        </div>
      </div>

      <div className="space-y-12">
        {/* Upper Jaw */}
        <div className="space-y-4">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center">
            Upper Jaw (Maxilla)
          </p>
          <div className="flex justify-center gap-2 flex-wrap">
            {teethUpper.map((num) => (
              <Tooth
                key={num}
                number={num}
                status={data[num]}
                onClick={handleToothClick}
              />
            ))}
          </div>
        </div>

        {/* Lower Jaw */}
        <div className="space-y-4">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center">
            Lower Jaw (Mandible)
          </p>
          <div className="flex justify-center gap-2 flex-wrap">
            {teethLower.map((num) => (
              <Tooth
                key={num}
                number={num}
                status={data[num]}
                onClick={handleToothClick}
              />
            ))}
          </div>
        </div>
      </div>

      {selectedTooth && (
        <div className="mt-8 p-6 bg-blue-50 rounded-2xl border border-blue-100 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-blue-600 text-white w-8 h-8 rounded-lg flex items-center justify-center font-bold">
              {selectedTooth}
            </div>
            <p className="font-bold text-slate-900">
              Updating Tooth #{selectedTooth}
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              "Healthy",
              "Decayed",
              "Filled",
              "Missing",
              "Crowned",
              "Extraction Required",
            ].map((status) => (
              <button
                key={status}
                onClick={() => updateStatus(status)}
                className="px-4 py-2.5 bg-white border border-blue-200 rounded-xl text-sm font-semibold text-blue-700 hover:bg-blue-600 hover:text-white transition-all shadow-sm"
              >
                {status}
              </button>
            ))}
          </div>
          <button
            onClick={() => setSelectedTooth(null)}
            className="mt-4 text-xs font-bold text-slate-400 hover:text-slate-600 uppercase tracking-wider"
          >
            Cancel Selection
          </button>
        </div>
      )}

      {!selectedTooth && (
        <div className="mt-8 flex items-center gap-2 p-4 bg-slate-50 rounded-xl text-slate-500 text-sm italic">
          <Info className="w-4 h-4" />
          Click on any tooth to view options or record findings
        </div>
      )}
    </div>
  );
}
