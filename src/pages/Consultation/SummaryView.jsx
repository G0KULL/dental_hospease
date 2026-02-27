import React, { useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useReactToPrint } from "react-to-print";

const SummaryView = ({ data, onClose }) => {
  const navigate = useNavigate();
  const componentRef = useRef();

  const handlePrint = useReactToPrint({
    contentRef: componentRef,
  });

  const { consultation, patient, doctor, optometry } = data;

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-8 animate-in fade-in duration-700">
      <div className="flex justify-between items-center mb-8 sticky top-0 bg-white/80 backdrop-blur-md py-4 z-10 border-b">
        <h2 className="text-2xl font-bold text-gray-800">
          Consultation Summary
        </h2>
        <div className="flex gap-3">
          {data.consultation.pog_data &&
            Object.entries(data.consultation.pog_data).some(
              ([key, val]) =>
                val &&
                val.toString().trim() !== "" &&
                ![
                  "loadLastPG",
                  "clear",
                  "duration",
                  "pg_remarks",
                  "remarks",
                ].includes(key),
            ) && (
              <button
                onClick={() => navigate("/opticals")}
                className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-lg shadow-green-200"
              >
                New Order
              </button>
            )}
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
          >
            Print Prescription
          </button>
          <button
            onClick={onClose}
            className="flex items-center gap-2 px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Close
          </button>
        </div>
      </div>

      <div
        ref={componentRef}
        className="bg-white p-8 border rounded-2xl shadow-sm print:shadow-none print:border-none"
      >
        {/* Prescription Header */}
        <div className="flex justify-between items-start border-b-2 border-gray-100 pb-8 mb-8">
          <div>
            <h1 className="text-3xl font-black text-[#14416D] mb-1">
              Prescription
            </h1>
            <p className="text-gray-500 font-medium">
              Appointment ID: {consultation.appointment_id}
            </p>
          </div>
          <div className="text-right">
            <h3 className="font-bold text-lg text-gray-800">
              {patient.company_name || "HospEase Digital Healthcare"}
            </h3>
            <p className="text-sm text-gray-500">
              Professional Eye Care Services
            </p>
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 mb-10">
          <div className="space-y-4">
            <div className="flex items-center gap-4 bg-gray-50 p-4 rounded-xl shadow-sm">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold shrink-0">
                {patient.fullName?.[0]}
              </div>
              <div className="min-w-0">
                <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                  Patient Name
                </p>
                <p className="text-base sm:text-lg font-bold text-gray-800 truncate">
                  {patient.fullName}
                </p>
                <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                  MR ID
                </p>
                <p className="font-bold text-gray-800">
                  {patient.custom_id || patient.id}
                </p>
                <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                  Gender/Age
                </p>
                <p className="font-bold text-gray-800">
                  {patient.gender} / {patient.age}Y
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-gray-50 p-4 rounded-xl">
              <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                Consulting Doctor
              </p>
              <p className="text-lg font-bold text-[#7E4363]">{doctor}</p>
              <br></br>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                Date
              </p>
              <p className="font-bold text-gray-800">
                {new Date().toLocaleDateString("en-GB")}
              </p>
            </div>
          </div>
        </div>

        {/* POG Data Table */}
        {consultation.pog_data &&
          Object.keys(consultation.pog_data).length > 0 && (
            <div className="mb-10">
              <h4 className="text-sm font-black text-gray-400 uppercase tracking-[0.2em] mb-4">
                Patient Owned Glasses (POG)
              </h4>
              <div className="overflow-x-auto border rounded-xl shadow-sm">
                <table className="w-full text-sm text-left whitespace-nowrap">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="px-4 py-3 font-bold text-gray-600">Eye</th>
                      <th className="px-4 py-3 font-bold text-gray-600 text-center">
                        Sph
                      </th>
                      <th className="px-4 py-3 font-bold text-gray-600 text-center">
                        Cyl
                      </th>
                      <th className="px-4 py-3 font-bold text-gray-600 text-center">
                        Axis
                      </th>
                      <th className="px-4 py-3 font-bold text-gray-600 text-center">
                        VA
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {[
                      { label: "OD (Right)", prefix: "od_Distant" },
                      { label: "OS (Left)", prefix: "os_Distant" },
                    ].map((e) => (
                      <tr key={e.prefix} className="hover:bg-gray-50/50">
                        <td className="px-4 py-3 font-medium bg-gray-50/20">
                          {e.label}
                        </td>
                        <td className="px-4 py-3 text-center">
                          {consultation.pog_data[`${e.prefix}_sph`]}
                        </td>
                        <td className="px-4 py-3 text-center">
                          {consultation.pog_data[`${e.prefix}_cyl`]}
                        </td>
                        <td className="px-4 py-3 text-center">
                          {consultation.pog_data[`${e.prefix}_axis`]}
                        </td>
                        <td className="px-4 py-3 text-center">
                          {consultation.pog_data[`${e.prefix}_pg`]}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        {/* Drawing Section */}
        {consultation.drawing && (
          <div className="mb-10">
            <h4 className="text-sm font-black text-gray-400 uppercase tracking-[0.2em] mb-4">
              Examination Drawing
            </h4>
            <div className="border rounded-xl p-4 flex justify-center bg-gray-50">
              <img
                src={consultation.drawing}
                alt="Examination Drawing"
                className="max-w-full h-auto rounded-lg shadow-sm border bg-white"
              />
            </div>
          </div>
        )}

        {/* Diagnosis & Findings */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-10">
          <div>
            <h4 className="text-sm font-black text-gray-400 uppercase tracking-[0.2em] mb-4 border-b pb-2">
              Diagnosis
            </h4>
            <div className="space-y-4">
              {consultation.diagnosis?.map((d, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-400 mt-2 shrink-0"></div>
                  <div>
                    <p className="font-bold text-gray-800">{d.condition}</p>
                    <p className="text-xs font-black text-gray-400 uppercase">
                      Eye: {d.eye}
                    </p>
                  </div>
                </div>
              ))}
              {!consultation.diagnosis?.length && (
                <p className="text-gray-400 italic">No diagnosis recorded</p>
              )}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-black text-gray-400 uppercase tracking-[0.2em] mb-4 border-b pb-2">
              Clinical Notes
            </h4>
            <div className="space-y-4">
              {consultation.dia_comments_re && (
                <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">
                    Right Eye (RE)
                  </p>
                  <p className="text-gray-700 leading-relaxed">
                    {consultation.dia_comments_re}
                  </p>
                </div>
              )}
              {consultation.dia_comments_le && (
                <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">
                    Left Eye (LE)
                  </p>
                  <p className="text-gray-700 leading-relaxed">
                    {consultation.dia_comments_le}
                  </p>
                </div>
              )}
              {consultation.extra_note && (
                <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">
                    Additional Notes
                  </p>
                  <p className="text-gray-700 leading-relaxed">
                    {consultation.extra_note}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Medicines / Prescription */}
        <div className="mb-10 bg-blue-50/30 p-6 rounded-2xl border border-blue-100">
          <h4 className="text-sm font-black text-gray-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
            <span className="w-8 h-[2px] bg-blue-200"></span> Prescribed
            Medicines
          </h4>
          <div className="space-y-4">
            {consultation.medicines?.map((m, i) => (
              <div
                key={i}
                className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-white rounded-xl border border-blue-100 shadow-sm"
              >
                <div className="md:col-span-1">
                  <p className="text-[10px] font-black text-blue-400 uppercase tracking-wider mb-1">
                    Medicine
                  </p>
                  <p className="font-bold text-gray-800">
                    {m.medicine_name || m.name}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-blue-400 uppercase tracking-wider mb-1">
                    Dosage
                  </p>
                  <p className="text-gray-700">{m.dosage}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-blue-400 uppercase tracking-wider mb-1">
                    Frequency
                  </p>
                  <p className="text-gray-700">{m.frequency}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-blue-400 uppercase tracking-wider mb-1">
                    Duration
                  </p>
                  <p className="text-gray-700">{m.duration}</p>
                </div>
              </div>
            ))}
            {!consultation.medicines?.length && (
              <p className="text-gray-400 italic text-center py-4">
                No medicines prescribed
              </p>
            )}
          </div>
        </div>

        {/* Follow up & Sign */}
        <div className="flex flex-col md:flex-row justify-between items-end gap-10 pt-10 border-t-2 border-dashed border-gray-100">
          <div className="w-full md:w-1/2">
            <div className="bg-[#7E4363]/5 p-4 rounded-xl border border-[#7E4363]/10">
              <p className="text-xs font-black text-[#7E4363] uppercase tracking-wider mb-2">
                Follow-up Instructions
              </p>
              <div className="flex items-center gap-3">
                <div className="px-3 py-1 bg-white border border-[#7E4363]/20 rounded-md font-bold text-[#7E4363]">
                  {consultation.followup_date
                    ? new Date(consultation.followup_date).toLocaleDateString(
                        "en-GB",
                      )
                    : "As directed"}
                </div>
                <p className="text-sm text-gray-500 font-medium">
                  {consultation.nextVisit || "Please visit again for review"}
                </p>
              </div>
            </div>
          </div>

          <div className="text-right pb-4">
            <div className="w-48 h-px bg-gray-200 mb-4 ml-auto"></div>
            <p className="font-bold text-gray-800">{doctor}</p>
            <p className="text-xs font-black text-gray-400 uppercase tracking-widest">
              Authorized Signature
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SummaryView;
