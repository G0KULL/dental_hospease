// Details.jsx
import React, { useState, useEffect } from "react";
import Diagnosis from "./Diagnosis";
import Procedure from "./Procedure";
import OTCounselling from "./OtCounselling";
import PrescribeMedi from "./PrescribeMedi";

const Details = ({ onChange, consultationId, patientData, initialData }) => {
  const [openModal, setOpenModal] = useState(null);
  const hasInitialized = React.useRef(false);

  const [medicineData, setMedicineData] = useState({
    medicines: [],
    kit: null,
    instruction: [],
  });

  const [diagnosisData, setDiagnosisData] = useState({
    diagnosisList: [],
    doctorComments: { LE: "", RE: "" },
  });

  const [procedureData, setProcedureData] = useState({
    procedureList: [],
    doctorComments: { LE: "", RE: "" },
  });

  const [otCounsellingData, setOtCounsellingData] = useState({
    otCounsellingList: [],
  });

  // Sync initial data from prop only once
  useEffect(() => {
    if (initialData && !hasInitialized.current) {
      if (initialData.diagnosisList)
        setDiagnosisData({
          diagnosisList: initialData.diagnosisList,
          doctorComments: initialData.diagnosisComments || { LE: "", RE: "" },
        });
      if (initialData.procedureList)
        setProcedureData({
          procedureList: initialData.procedureList,
          doctorComments: initialData.procedureComments || { LE: "", RE: "" },
        });
      if (initialData.otCounsellingList)
        setOtCounsellingData({
          otCounsellingList: initialData.otCounsellingList,
        });
      if (initialData.medicines)
        setMedicineData({
          medicines: initialData.medicines,
          kit: initialData.kit,
          instruction: initialData.instruction,
        });

      if (initialData.medicines)
        setMedicineData({
          medicines: initialData.medicines,
          kit: initialData.kit,
          instruction: initialData.instruction,
        });

      hasInitialized.current = true;
    }
  }, [initialData]);

  // FIXED useEffect
  useEffect(() => {
    if (onChange) {
      onChange({
        diagnosisList: diagnosisData.diagnosisList,
        diagnosisComments: diagnosisData.doctorComments,

        procedureList: procedureData.procedureList,
        procedureComments: procedureData.doctorComments,

        otCounsellingList: otCounsellingData.otCounsellingList,

        medicines: medicineData.medicines, // ✔️ IMPORTANT
        kit: medicineData.kit,
        instruction: medicineData.instruction,
      });
    }
  }, [diagnosisData, procedureData, otCounsellingData, medicineData, onChange]);

  const renderModal = () => {
    switch (openModal) {
      case "diagnosis":
        return (
          <Diagnosis
            onClose={() => setOpenModal(null)}
            onDataChange={(data) => setDiagnosisData(data)}
            consultationId={consultationId}
          />
        );
      case "procedure":
        return (
          <Procedure
            onClose={() => setOpenModal(null)}
            onDataChange={(data) => setProcedureData(data)}
            consultationId={consultationId}
            patientId={
              patientData ? patientData.patient_id || patientData.id : null
            }
            patientData={patientData}
          />
        );
      case "ot":
        return (
          <OTCounselling
            onClose={() => setOpenModal(null)}
            onDataChange={(data) => setOtCounsellingData(data)}
          />
        );
      case "treatment":
        return (
          <PrescribeMedi
            onClose={() => setOpenModal(null)}
            onDataChange={(data) => setMedicineData(data)}
            consultationId={consultationId}
            patientId={
              patientData ? patientData.patient_id || patientData.id : null
            }
            initialKit={medicineData.kit}
            initialInstructions={medicineData.instruction}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="p-6 space-y-12">
      {/* All your sections (Diagnosis, Procedure, OT, Treatment) stay same */}
      {/* ================= DIAGNOSIS ================= */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold mb-3">DIAGNOSIS</h1>
        <div
          className="bg-[#F7DACD] rounded-xl shadow-md p-4 sm:p-6 cursor-pointer hover:shadow-lg transition-shadow"
          onClick={() => setOpenModal("diagnosis")}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-semibold text-gray-800">
                Diagnosis
              </h2>
              <div className="w-full bg-white rounded-xl sm:rounded-full px-4 py-3 sm:py-4 min-h-[50px] flex items-center border border-orange-100 shadow-inner">
                <p className="text-sm sm:text-base text-gray-700 truncate w-full">
                  {diagnosisData.diagnosisList
                    ?.map((d) => d.condition)
                    .join(", ") || "No diagnosis selected"}
                </p>
              </div>
            </div>
            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-semibold text-gray-800">
                Selected Eye
              </h2>
              <div className="w-full bg-white rounded-xl sm:rounded-full px-4 py-3 sm:py-4 min-h-[50px] flex items-center border border-orange-100 shadow-inner">
                <p className="text-sm sm:text-base text-gray-700 truncate w-full">
                  {diagnosisData.diagnosisList?.map((d) => d.eye).join(", ") ||
                    "N/A"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================= PROCEDURE ================= */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold mb-3">PROCEDURE</h1>
        <div
          className="bg-[#F7DACD] rounded-xl shadow-md p-4 sm:p-6 cursor-pointer hover:shadow-lg transition-shadow"
          onClick={() => setOpenModal("procedure")}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-semibold text-gray-800">
                Procedure
              </h2>
              <div className="w-full bg-white rounded-xl sm:rounded-full px-4 py-3 sm:py-4 min-h-[50px] flex items-center border border-orange-100 shadow-inner">
                <p className="text-sm sm:text-base text-gray-700 truncate w-full">
                  {procedureData.procedureList?.map((p) => p.name).join(", ") ||
                    "No procedures"}
                </p>
              </div>
            </div>
            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-semibold text-gray-800">
                Amount
              </h2>
              <div className="w-full bg-white rounded-xl sm:rounded-full px-4 py-3 sm:py-4 min-h-[50px] flex items-center border border-orange-100 shadow-inner">
                <p className="text-sm sm:text-base text-gray-700 font-bold">
                  {procedureData.procedureList
                    ?.map((p) => p.amount || "")
                    .filter(Boolean)
                    .join(", ") || "0"}
                </p>
              </div>
            </div>
            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-semibold text-gray-800">
                Eye
              </h2>
              <div className="w-full bg-white rounded-xl sm:rounded-full px-4 py-3 sm:py-4 min-h-[50px] flex items-center border border-orange-100 shadow-inner">
                <p className="text-sm sm:text-base text-gray-700">
                  {procedureData.procedureList?.map((p) => p.eye).join(", ") ||
                    "N/A"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================= OT COUNSELLING ================= */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold mb-3">OT COUNSELLING</h1>
        <div
          className="bg-[#F7DACD] rounded-xl shadow-md p-4 sm:p-6 cursor-pointer hover:shadow-lg transition-shadow"
          onClick={() => setOpenModal("ot")}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-semibold text-gray-800">
                Surgery Name
              </h2>
              <div className="w-full bg-white rounded-xl sm:rounded-full px-4 py-3 sm:py-4 min-h-[50px] flex items-center border border-orange-100 shadow-inner">
                <p className="text-sm sm:text-base text-gray-700 truncate w-full">
                  {otCounsellingData.otCounsellingList
                    ?.map((o) => o.procedure_name)
                    .join(", ") || "None"}
                </p>
              </div>
            </div>
            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-semibold text-gray-800">
                Selected Eye
              </h2>
              <div className="w-full bg-white rounded-xl sm:rounded-full px-4 py-3 sm:py-4 min-h-[50px] flex items-center border border-orange-100 shadow-inner">
                <p className="text-sm sm:text-base text-gray-700">
                  {otCounsellingData.otCounsellingList
                    ?.map((o) => o.eye)
                    .join(", ") || "N/A"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================= TREATMENT ================= */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold mb-3">TREATMENT</h1>
        <div
          className="bg-[#F7DACD] rounded-xl shadow-md p-4 sm:p-6 cursor-pointer hover:shadow-lg transition-shadow"
          onClick={() => setOpenModal("treatment")}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {["Medicine", "Dosage", "Duration", "Route"].map((label) => (
              <div key={label} className="space-y-1">
                <h2 className="text-xl sm:text-2xl font-semibold text-gray-800">
                  {label}
                </h2>
                <div className="w-full bg-white rounded-xl sm:rounded-full px-4 py-3 sm:py-4 min-h-[50px] flex items-center border border-orange-100 shadow-inner">
                  <p className="text-sm sm:text-base text-gray-700 truncate w-full">
                    {medicineData.medicines
                      ?.map((m) => {
                        const key =
                          label === "Medicine"
                            ? "item_name"
                            : label.toLowerCase();
                        return m[key];
                      })
                      .join(", ") || "N/A"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {openModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-start pt-20 z-50">
          <div
            className="absolute inset-0"
            onClick={() => setOpenModal(null)}
          />
          <div
            className="relative z-10 w-11/12 max-w-7xl"
            onClick={(e) => e.stopPropagation()}
          >
            {renderModal()}
          </div>
        </div>
      )}
    </div>
  );
};

export default Details;
