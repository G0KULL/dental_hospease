import React, { useState } from "react";
import { useNavigate } from "react-router-dom";


const Document4 = () => {
  const navigate = useNavigate(); // ✅ Initialize navigate

  const [answers, setAnswers] = useState({
    medication: "",
    transfusion: "",
    food: "",
  });

  const handleChange = (field, value) => {
    setAnswers((prev) => ({ ...prev, [field]: value }));
  };

  //Function to print the current page
  const handlePrint = () => {
    window.print();
  };

  //  Navigate to next page
  const handleNext = () => {
    navigate("/document5"); 
  };

  return (
    <div className="max-w-8xl md:m-10 mx-auto p-6 space-y-8 relative">
     

      {/* Heading */}
      <div>
        <h2 className="text-3xl md:text-4xl">Surgery / Schedule Surgery</h2>
        <p className="text-xl md:text-2xl font-semibold mt-2">Patient Information</p>
      </div>

      {/* Patient Info Card */}
      <div className="bg-[#CBDCEB] rounded-xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-md">
        <div className="space-y-2 text-lg md:text-2xl w-full md:w-2/3 font-medium">
          <p>
            <span className="font-bold">Name:</span> SACHIN
          </p>
          <p>
            <span className="font-bold">Age:</span> 55 YEARS
          </p>
          <p>
            <span className="font-bold">Gender:</span> Male
          </p>
          <p>
            <span className="font-bold">MR Number:</span> 196615
          </p>
          <p>
            <span className="font-bold">Visit Date:</span> 2025-08-28
          </p>
          <p>
            <span className="font-bold">Visit Type:</span> NEW GUEST | GENERAL CONSULTATION
          </p>
          <p>
            <span className="font-bold">Doctor:</span> DOCTOR
          </p>
        </div>

        <div className="flex-shrink-0">
          <img
            src="/icons/patient.jpg"
            alt="Patient"
            className="w-48 h-48 md:w-52 md:h-52 object-cover rounded-lg shadow-lg"
          />
        </div>
      </div>

      {/* Vitals Section */}
      <div className="max-w-8xl mx-auto mt-6 space-y-6 bg-[#CBDCEB] p-8 rounded-xl shadow-md">
        {/* First row - Temp, Pulse, BP */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { label: "Temp (°F)", id: "temp" },
            { label: "Pulse", id: "pulse" },
            { label: "BP", id: "bp" },
          ].map((field) => (
            <div key={field.id}>
              <label className="block text-gray-800 font-semibold mb-1">{field.label}</label>
              <input
                type="text"
                className="w-full border rounded-lg focus:outline-none bg-white p-2"
              />
            </div>
          ))}
        </div>

        {/* Second row - GRBS, Height, Weight */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { label: "GRBS", id: "grbs" },
            { label: "Height (cm)", id: "height" },
            { label: "Weight (kg)", id: "weight" },
          ].map((field) => (
            <div key={field.id}>
              <label className="block text-gray-800 font-semibold mb-1">{field.label}</label>
              <input
                type="text"
                className="w-full border rounded-lg focus:outline-none bg-white p-2"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Orientation Section */}
      <h1 className="font-semibold text-2xl">Orientation to Patient Environment</h1>

      <div className="max-w-8xl mx-auto mt-6 space-y-6">
        {/* First row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {["Room", "Bathroom", "Visitor Policy"].map((label) => (
            <div key={label}>
              <label className="block text-gray-700 font-medium mb-1">{label}</label>
              <input
                type="text"
                className="w-full border rounded-lg border-gray-500 focus:outline-none bg-transparent p-1"
              />
            </div>
          ))}
        </div>

        {/* Second row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {["Smoking Policy", "Emergency Kit", "Nurses Call"].map((label) => (
            <div key={label}>
              <label className="block text-gray-700 font-medium mb-1">{label}</label>
              <input
                type="text"
                className="w-full border rounded-lg border-gray-500 focus:outline-none bg-transparent p-1"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Allergies Section */}
      <div className="mx-auto p-8 font-sans text-gray-800 max-w-8xl">
        <h2 className="text-2xl font-bold mb-6">Allergies / Adverse Reactions</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
          {/* LEFT SIDE - Questions */}
          <div className="space-y-8 w-full">
            {[
              { label: "Medication / Drugs", options: ["Not Now", "Yes", "No"], key: "medication" },
              { label: "Blood Transfusion", options: ["Yes", "No"], key: "transfusion" },
              { label: "Food", options: ["Yes", "No"], key: "food" },
            ].map((item) => (
              <div
                key={item.key}
                className="border border-gray-500 rounded-lg p-4 flex flex-col justify-center h-[120px] w-full bg-white"
              >
                <div className="flex items-center justify-between w-full">
                  <p className="font-semibold text-lg whitespace-nowrap">{item.label}:</p>
                  <div className="flex items-center gap-6">
                    {item.options.map((option) => (
                      <label key={option} className="flex items-center gap-2 cursor-pointer">
                        <span
                          className={`w-5 h-5 border-2 rounded-full flex items-center justify-center ${
                            answers[item.key] === option ? "border-yellow-500" : "border-gray-600"
                          }`}
                          onClick={() => handleChange(item.key, option)}
                        >
                          {answers[item.key] === option && (
                            <span className="w-3 h-3 bg-yellow-500 rounded-full"></span>
                          )}
                        </span>
                        <span className="text-gray-800">{option}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* RIGHT SIDE - Inputs */}
          <div className="space-y-8 w-full flex flex-col justify-between">
            <div className="h-[120px] flex flex-col justify-center">
              <label className="block text-gray-800 font-semibold mb-2">If Yes, Name of Drug:</label>
              <input
                type="text"
                className="w-full h-20 border border-gray-400 rounded-lg p-2 focus:outline-none bg-white"
                disabled={answers.medication !== "Yes"}
                placeholder="Enter drug name"
              />
            </div>

            <div className="h-[120px] flex flex-col justify-center">
              <label className="block text-gray-800 font-semibold mb-2">If Yes, (Event):</label>
              <input
                type="text"
                className="w-full h-20 border border-gray-400 rounded-lg p-2 focus:outline-none bg-white"
                disabled={answers.transfusion !== "Yes"}
                placeholder="Enter event"
              />
            </div>

            <div className="h-[120px] flex flex-col justify-center">
              <label className="block text-gray-800 font-semibold mb-2">If Yes, Name of Food:</label>
              <input
                type="text"
                className="w-full h-20 border border-gray-400 rounded-lg p-2 focus:outline-none bg-white"
                disabled={answers.food !== "Yes"}
                placeholder="Enter food name"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Fall Risk Reaction */}
      <h1 className="text-2xl font-bold mb-6">Fall Risk Reaction:</h1>
      <div className="p-6 space-y-4">
        {[
          "Age over 60",
          "Impaired judgement / Post operative / Sedated / Previous fall",
          "Muscular Weakness",
          "Sensory Deficit / Others",
        ].map((label, index) => (
          <div
            key={index}
            className="flex items-center justify-between border border-gray-300 rounded-lg p-3 hover:bg-gray-50 transition-all"
          >
            <label className="text-gray-800 text-base font-medium pr-4 w-full">
              {label}
            </label>
            <input type="checkbox" className="w-5 h-5 accent-indigo-600 cursor-pointer" />
          </div>
        ))}
      </div>

      {/* Current Medications */}
      <div className="mx-auto mt-10 p-6">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">Current Medications</h2>

        <div className="grid grid-cols-4 gap-4 font-semibold text-gray-700 pb-2 mb-4 text-center">
          <div>Medication</div>
          <div>Dose</div>
          <div>Frequency</div>
          <div>Date/Time of Last Dose</div>
        </div>

        <div className="space-y-4">
          {[...Array(2)].map((_, rowIndex) => (
            <div key={rowIndex} className="grid grid-cols-4 gap-4">
              {[...Array(4)].map((_, colIndex) => (
                <input
                  key={`${rowIndex}-${colIndex}`}
                  type="text"
                  className="border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 w-full"
                />
              ))}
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

export default Document4;
