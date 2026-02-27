import React from "react";
import { useNavigate } from "react-router-dom";

const Document6 = () => {
  const navigate = useNavigate(); 

  //Function to print the current page
  const handlePrint = () => {
    window.print();
  };

  //  Navigate to next page
  const handleNext = () => {
    navigate("/document7"); // 👈 Change this route as needed
  };

  return (
    <div className="max-w-8xl mx-auto p-8 space-y-10 font-sans text-gray-800 leading-relaxed">
      {/* Heading */}
      <h1 className="text-3xl font-bold text-center uppercase tracking-wide">
        Surgical Notes
      </h1>

      {/* Patient Info Section */}
      <div className="bg-[#CBDCEB] rounded-xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-md">
        <div className="space-y-2 text-base md:text-lg font-medium w-full md:w-2/3">
          <p>
            <span className="font-semibold text-gray-700">MR No:</span>
          </p>
          <p>
            <span className="font-semibold text-gray-700">Patient Name:</span>
          </p>
          <p>
            <span className="font-semibold text-gray-700">DOB & Age:</span>
          </p>
          <p>
            <span className="font-semibold text-gray-700">Sex:</span>
          </p>
        </div>

        <div className="flex-shrink-0">
          <img
            src="/icons/patient.jpg"
            alt="Patient"
            className="w-40 h-40 md:w-48 md:h-48 object-cover rounded-lg shadow-lg border border-gray-300"
          />
        </div>
      </div>

      {/* Vitals Section */}
      <div className="p-10 space-y-6 ">
        <h2 className="text-2xl font-semibold mb-4">
          Vitals & Clinical Observations
        </h2>

        {/* Full Width Inputs */}
        <div className="space-y-6">
          {[
            { id: "bp", label: "BP:" },
            { id: "grbs", label: "GRBS:" },
            { id: "pulse", label: "Pulse:" },
            { id: "nct", label: "NCT:" },
          ].map(({ id, label }) => (
            <div key={id} className="flex flex-col w-full">
              <label htmlFor={id} className="text-gray-700 font-semibold mb-2">
                {label}
              </label>
              <input
                id={id}
                type="text"
                className="w-full h-[260px] border border-gray-400 rounded-lg p-3 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Buttons Section */}
      <div className="flex flex-col sm:flex-row justify-end items-center gap-4 mt-10">
        <button
          onClick={handlePrint}
          className="bg-gray-500 hover:bg-gray-700 text-white font-semibold py-2 px-6 rounded-lg shadow-md transition duration-300 w-full sm:w-auto"
        >
           Print
        </button>
        <button
          onClick={handleNext}
          className="bg-gray-500 hover:bg-gray-700 text-white font-semibold py-2 px-6 rounded-lg shadow-md transition duration-300 w-full sm:w-auto"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default Document6;
