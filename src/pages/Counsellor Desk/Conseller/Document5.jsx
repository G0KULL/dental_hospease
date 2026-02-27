import React, { useRef } from "react";
import { useNavigate } from "react-router-dom";

const Document5 = () => {
  const printRef = useRef();
  const navigate = useNavigate();

  // ✅ Print Function
  const handlePrint = () => {
    window.print();
  };

  // ✅ Next Page Function
  const handleNext = () => {
    navigate("/Document6"); // 👈 Change route to your next page
  };

  return (
    <div className="relative min-h-screen pb-32">
      <div ref={printRef} className="max-w-8xl md:m-10 mx-auto mt-8 space-y-6">
        <h1 className="text-3xl font-bold mb-4">Surgery / Schedule Surgery</h1>
        <p className="text-xl font-semibold mb-6">Patient Information</p>

        {/* Neurological Status */}
        <div className="border border-gray-500 rounded-xl p-4 flex flex-wrap items-center gap-20">
          <p className="font-semibold text-2xl mr-4 whitespace-nowrap">
            Neurological Status:
          </p>
          <label className="flex text-2xl items-center gap-4 cursor-pointer">
            <input type="checkbox" className="w-5 h-5 accent-indigo-600" />
            Conscious
          </label>
          <label className="flex text-2xl items-center gap-2 cursor-pointer">
            <input type="checkbox" className="w-4 h-4 accent-indigo-600" />
            Semi-Conscious
          </label>
          <label className="flex text-2xl items-center gap-2 cursor-pointer">
            <input type="checkbox" className="w-4 h-4 accent-indigo-600" />
            Comatosed
          </label>
        </div>

        {/* Psychology Status */}
        <div className="border border-gray-500 rounded-xl p-4 flex flex-wrap items-center gap-20">
          <p className="font-semibold text-2xl mr-4 whitespace-nowrap">
            Psychology Status:
          </p>
          <label className="flex text-2xl items-center gap-2 cursor-pointer">
            <input type="checkbox" className="w-4 h-4 accent-indigo-600" />
            Anxious
          </label>
          <label className="flex text-2xl items-center gap-2 cursor-pointer">
            <input type="checkbox" className="w-4 h-4 accent-indigo-600" />
            Depressed
          </label>
          <label className="flex text-2xl items-center gap-2 cursor-pointer">
            <input type="checkbox" className="w-4 h-4 accent-indigo-600" />
            Angry
          </label>
          <label className="flex text-2xl items-center gap-2 cursor-pointer">
            <input type="checkbox" className="w-4 h-4 accent-indigo-600" />
            Combative
          </label>
        </div>

        {/* Other */}
        <div className="mx-auto m-10 mt-4">
          <label
            className="block text-gray-700 text-3xl font-medium mb-2"
            htmlFor="other"
          >
            Other:
          </label>
          <input
            id="other"
            type="text"
            className="w-full h-[260px] border border-gray-600 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-500"
          />
        </div>

        {/* Name, Signature, Time, Date */}
        <div className="mx-auto mt-6 space-y-4">
          <div className="flex flex-col md:flex-row items-center gap-4">
            <label
              className="w-32 text-2xl font-medium text-gray-700"
              htmlFor="name"
            >
              Name:
            </label>
            <input
              id="name"
              type="text"
              className="flex-1 p-2 border border-gray-400 rounded focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>

          <div className="flex flex-col md:flex-row items-center gap-4">
            <label
              className="w-32 text-2xl font-medium text-gray-700"
              htmlFor="signature"
            >
              Signature:
            </label>
            <input
              id="signature"
              type="text"
              className="flex-1 p-2 border border-gray-400 rounded focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>

          <div className="flex flex-col md:flex-row items-center gap-4">
            <label
              className="w-32 text-2xl font-medium text-gray-700"
              htmlFor="time"
            >
              Time:
            </label>
            <input
              id="time"
              type="text"
              className="flex-1 p-2 border border-gray-400 rounded focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>

          <div className="flex flex-col md:flex-row items-center gap-4">
            <label
              className="w-32 text-2xl font-medium text-gray-700"
              htmlFor="date"
            >
              Date:
            </label>
            <input
              id="date"
              type="text"
              className="flex-1 p-2 border border-gray-400 rounded focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>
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

export default Document5;
