import React, { useRef } from "react";
import { useNavigate } from "react-router-dom";

const Document7 = () => {
  const printRef = useRef();
  const navigate = useNavigate();

  // 🖨️ Print only the consult section
  const handlePrint = () => {
    const printContent = printRef.current;
    const WinPrint = window.open("", "", "width=900,height=650");
    WinPrint.document.write(`
      <html>
        <head>
          <title>Consult Notes</title>
          <style>
            body {
              font-family: sans-serif;
              margin: 20px;
              color: #333;
            }
            .print-box {
              border: 1px solid #999;
              border-radius: 12px;
              padding: 20px;
              background: #fff;
            }
            textarea {
              width: 100%;
              height: 700px;
              border: 1px solid #ccc;
              border-radius: 10px;
              padding: 12px;
              font-size: 14px;
              resize: none;
            }
            .consult-field {
              display: flex;
              justify-content: flex-end;
              align-items: center;
              gap: 8px;
              margin-top: 20px;
              font-weight: 500;
            }
            input {
              border: 1px solid #999;
              border-radius: 6px;
              padding: 6px 10px;
              width: 180px;
            }
          </style>
        </head>
        <body>
          <div class="print-box">
            ${printContent.innerHTML}
          </div>
        </body>
      </html>
    `);
    WinPrint.document.close();
    WinPrint.print();
    WinPrint.close();
  };

  return (
    <div className="max-w-8xl mx-auto p-8 space-y-10 font-sans text-gray-800 leading-relaxed">
      {/* Title */}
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

      {/* 🔹 Replaced Border Section */}
      <div
        ref={printRef}
        className="relative border border-gray-400 w-full rounded-xl bg-white shadow-lg p-6 flex flex-col"
      >
        {/* Heading inside the box */}
        <div className="flex justify-between items-center mb-4">
          {/* <h2 className="text-2xl font-semibold text-gray-800">Consult Notes</h2> */}
        </div>

        {/* Text Area */}
        <textarea
          placeholder="Write your surgical notes here..."
          className="w-full flex-grow  p-4 text-gray-700   min-h-[650px]"
        />

        {/* Consult input at bottom-right */}
        <div className="flex justify-end items-center gap-2 mt-4 flex-wrap">
          <label htmlFor="consult" className="text-gray-700 font-medium">
            Consult:
          </label>
          <input
            id="consult"
            type="text"
            // placeholder="Enter doctor name or details"
            className=" rounded-md p-2 w-60 sm:w-48 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
        </div>
      </div>

      {/* Buttons Below */}
      <div className="flex justify-end gap-6 mt-8 flex-wrap">
        <button
          onClick={handlePrint}
          className="bg-gray-500 hover:bg-gray-700 text-white font-semibold py-2 px-6 rounded-lg shadow-md transition duration-300"
        >
          🖨️ Print
        </button>

        {/* <button
          onClick={() => navigate("/document8")}
          className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-6 rounded-lg shadow-md transition duration-300"
        >
          ➡️ Next
        </button> */}
      </div>
    </div>
  );
};

export default Document7;
