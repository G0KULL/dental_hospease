import React from "react";
import { useNavigate } from "react-router-dom";
import { X, User } from "lucide-react";

const PatientExaminationProfile = ({ patient, onClose }) => {
  const navigate = useNavigate();

  if (!patient) return null;

  return (
    <div className="relative bg-white w-[427px] max-w-full h-auto p-8 rounded-3xl flex flex-col items-center justify-center text-center shadow-2xl border border-gray-100">
      {/* Close Button */}
      <button
        className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        onClick={onClose}
      >
        <X className="w-6 h-6" />
      </button>

      {/* Profile Image Placeholder */}
      <div className="w-32 h-32 mb-6 bg-blue-50 rounded-full flex items-center justify-center border-4 border-white shadow-lg overflow-hidden">
        <User className="w-16 h-16 text-blue-500" />
      </div>

      {/* Dynamic Patient Info */}
      <h1 className="text-2xl font-bold text-gray-900 mb-1">
        {patient.fullName || "-"}
      </h1>
      <p className="text-gray-500 text-lg mb-2">
        {patient.age ? `${patient.age} years • ${patient.gender}` : "-"}
      </p>
      <div className="bg-blue-50 text-blue-700 px-4 py-1 rounded-full text-sm font-semibold mb-8 inline-block">
        {patient.patient_type || "GENERAL CONSULTATION"}
      </div>

      {/* Buttons / Options */}
      <div className="space-y-3 w-full">
        <button
          onClick={() =>
            navigate(`/dental-exam/${patient.id}`, {
              state: {
                appointment: patient,
                viewOnly: false,
                intime: new Date().toISOString(),
              },
            })
          }
          className="w-full bg-blue-600 text-white font-bold py-3 rounded-2xl cursor-pointer shadow-lg hover:bg-blue-700 hover:shadow-blue-200 transition-all active:scale-[0.98]"
        >
          START EXAMINATION
        </button>

        <button
          onClick={onClose}
          className="w-full bg-gray-50 text-gray-600 font-bold py-3 rounded-2xl cursor-pointer hover:bg-gray-100 transition-all active:scale-[0.98]"
        >
          CANCEL
        </button>
      </div>
    </div>
  );
};

export default PatientExaminationProfile;
