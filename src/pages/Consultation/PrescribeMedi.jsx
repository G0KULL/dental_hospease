// PrescribeMedi.jsx...
import React, { useState, useEffect } from "react";
import { Trash2, X } from "lucide-react";

const PrescribeMedi = ({
  onClose,
  onDataChange,
  patientId,
  consultationId,
  initialKit = "",
  initialInstructions = [],
}) => {
  const [selectedHeader, setSelectedHeader] = useState("");
  const [showKitModal, setShowKitModal] = useState(false);
  const [showInstructionPopup, setShowInstructionPopup] = useState(false);
  const API_BASE = import.meta.env.VITE_API_BASE;

  const [category, setCategory] = useState("ALL");
  const [itemName, setItemName] = useState("");
  const [dosage, setDosage] = useState("");
  const [selectedKit, setSelectedKit] = useState(initialKit);
  const [treatments, setTreatments] = useState([]);
  const [selectedInstructions, setSelectedInstructions] =
    useState(initialInstructions);

  const [form, setForm] = useState({
    frequency: "",
    duration: "",
    route: "",
    quantity: "",
    startDate: new Date().toISOString().split("T")[0],
    endDate: "",
  });

  const [medicines, setMedicines] = useState([]);
  const [kits, setKits] = useState([]);

  const headers = ["Medicine", "Kit", "Special instruction"];

  const toggleInstruction = (instr) => {
    setSelectedInstructions((prev) =>
      prev.includes(instr) ? prev.filter((i) => i !== instr) : [...prev, instr],
    );
  };

  // Fetch medicines
  useEffect(() => {
    const token = localStorage.getItem("token");
    fetch(`${API_BASE}/medicines`, {
      headers: { Authorization: token ? `Bearer ${token}` : "" },
    })
      .then((res) => res.json())
      .then((data) => setMedicines(Array.isArray(data) ? data : []))
      .catch((err) => console.error("Failed to fetch medicines:", err));
  }, []);

  // Fetch kits
  useEffect(() => {
    const token = localStorage.getItem("token");
    fetch(`${API_BASE}/kits`, {
      headers: { Authorization: token ? `Bearer ${token}` : "" },
    })
      .then((res) => res.json())
      .then((data) => setKits(Array.isArray(data) ? data : []))
      .catch(() => setKits([]));
  }, []);

  // Fetch treatments (Initial load only if consultationId exists)
  useEffect(() => {
    if (!consultationId || !patientId) return;

    const token = localStorage.getItem("token");
    const params = new URLSearchParams({
      patient_id: patientId,
      consultation_id: consultationId,
    }).toString();

    fetch(`${API_BASE}/treatments?${params}`, {
      headers: { Authorization: token ? `Bearer ${token}` : "" },
    })
      .then((res) => res.json())
      .then((data) => {
        const safeData = Array.isArray(data) ? data : [];
        setTreatments(safeData);
      })
      .catch((err) => console.error("Failed to fetch treatments:", err));
  }, [consultationId, patientId]);

  // Sync with parent whenever local treatments list, selectedKit or selectedInstructions changes
  useEffect(() => {
    if (typeof onDataChange === "function") {
      onDataChange({
        medicines: treatments,
        kit: selectedKit,
        instruction: selectedInstructions,
      });
    }
  }, [treatments, selectedKit, selectedInstructions, onDataChange]);

  // Modal scroll lock
  useEffect(() => {
    document.body.style.overflow =
      showKitModal || showInstructionPopup ? "hidden" : "auto";
    return () => (document.body.style.overflow = "auto");
  }, [showKitModal, showInstructionPopup]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddMedicine = async () => {
    let newRecords = [];
    const basePayload = {
      patient_id: patientId || null,
      consultation_id: consultationId || null,
      start_date: form.startDate || new Date().toISOString().split("T")[0],
      end_date: form.endDate || null,
    };

    // 1. Check if individual medicine is selected
    if (itemName && dosage) {
      newRecords.push({
        id: Date.now(),
        ...basePayload,
        category,
        item_name: itemName,
        medicine_name: itemName,
        dosage,
        frequency: form.frequency,
        duration: form.duration,
        route: form.route,
        quantity: form.quantity,
        instruction: selectedInstructions.join(", "),
      });
    }

    // 2. Check if a Kit is selected (and fetch its medicines if needed)
    else if (selectedKit) {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_BASE}/kits/${selectedKit}`, {
          headers: { Authorization: token ? `Bearer ${token}` : "" },
        });
        if (res.ok) {
          const kitData = await res.json();
          if (kitData.medicines && Array.isArray(kitData.medicines)) {
            kitData.medicines.forEach((m, idx) => {
              newRecords.push({
                id: Date.now() + idx + 1,
                ...basePayload,
                category: m.category || "Kit Item",
                item_name: m.name || m.itemName || m.item_name,
                medicine_name: m.name || m.itemName || m.item_name,
                dosage: m.dosage || "-",
                frequency: m.frequency || "",
                duration: m.duration || "-",
                route: m.route || "-",
                quantity: m.quantity || "1",
                instruction: m.instruction || "",
              });
            });
          }
        }
      } catch (err) {
        console.error("Failed to fetch kit details:", err);
      }
    }

    // 3. Check if standalone instructions are selected (no medicine/kit)
    else if (selectedInstructions.length > 0) {
      newRecords.push({
        id: Date.now(),
        ...basePayload,
        category: "Instruction",
        item_name: "Special Instructions",
        medicine_name: "Special Instructions",
        dosage: "-",
        frequency: "",
        duration: "-",
        route: "-",
        quantity: "-",
        instruction: selectedInstructions.join(", "),
      });
    }

    if (newRecords.length === 0) {
      alert("Please select a medicine, a kit, or special instructions first!");
      return;
    }

    setTreatments((prev) => [...prev, ...newRecords]);

    // Cleanup medication-specific fields only
    setCategory("ALL");
    setItemName("");
    setDosage("");
    setForm({
      frequency: "",
      duration: "",
      route: "",
      quantity: "",
      startDate: new Date().toISOString().split("T")[0],
      endDate: "",
    });
  };

  const handleDelete = (id) => {
    setTreatments((prev) => prev.filter((item) => item.id !== id));
  };

  const close = () => {
    if (typeof onClose === "function") onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-start pt-10 sm:pt-20 z-50">
      {/* Background */}
      <div className="absolute inset-0 z-0" onClick={close} />

      {/* Main Modal */}
      <div
        className="relative z-10 w-full max-w-8xl p-4 sm:p-6 bg-white rounded-2xl overflow-y-auto max-h-[90vh] space-y-4 sm:space-y-6 shadow-lg mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center">
          <h1 className="text-xl sm:text-2xl font-bold">PRESCRIBE MEDICINE</h1>
          <button
            type="button"
            onClick={close}
            className="text-gray-600 hover:text-red-600 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 w-full max-w-4xl mb-6">
          {headers.map((header) => (
            <div
              key={header}
              onClick={() => {
                setSelectedHeader(header);
                if (header === "Kit") setShowKitModal(true);
                if (header === "Special instruction")
                  setShowInstructionPopup(true);
              }}
              className={`flex-1 min-w-[120px] text-center px-4 py-2.5 cursor-pointer text-sm sm:text-base font-bold border rounded-full transition-all shadow-sm ${
                selectedHeader === header
                  ? "bg-[#F7DACD] border-orange-200 text-[#7E4363]"
                  : "bg-white text-gray-700 hover:bg-gray-50 border-gray-200"
              }`}
            >
              {header}
            </div>
          ))}
        </div>

        {/* Input Section */}
        <div className="p-4 sm:p-8 bg-[#F7DACD] rounded-2xl space-y-6 shadow-inner">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            <div className="space-y-1">
              <p className="font-bold text-xs uppercase tracking-wider text-[#7E4363] ml-2">
                Category
              </p>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-white rounded-xl px-4 py-2.5 border border-orange-100 focus:ring-2 focus:ring-[#7E4363] outline-none shadow-sm h-[45px]"
              >
                <option value="">Select Category</option>
                {medicines
                  .map((m) => m.category)
                  .filter((v, i, a) => a.indexOf(v) === i)
                  .map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
              </select>
            </div>

            <div className="space-y-1">
              <p className="font-bold text-xs uppercase tracking-wider text-[#7E4363] ml-2">
                Item Name
              </p>
              <select
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                className="w-full bg-white rounded-xl px-4 py-2.5 border border-orange-100 focus:ring-2 focus:ring-[#7E4363] outline-none shadow-sm h-[45px]"
              >
                <option value="">Select item</option>
                {medicines
                  .filter((m) => category === "ALL" || m.category === category)
                  .map((m) => (
                    <option key={m.id} value={m.name}>
                      {m.name}
                    </option>
                  ))}
              </select>
            </div>

            <div className="space-y-1">
              <p className="font-bold text-xs uppercase tracking-wider text-[#7E4363] ml-2">
                Dosage
              </p>
              <select
                value={dosage}
                onChange={(e) => setDosage(e.target.value)}
                className="w-full bg-white rounded-xl px-4 py-2.5 border border-orange-100 focus:ring-2 focus:ring-[#7E4363] outline-none shadow-sm h-[45px]"
              >
                <option value="">Select dosage</option>
                {medicines
                  .filter((m) => m.name === itemName)
                  .map((m) => (
                    <option key={m.id} value={m.dosage}>
                      {m.dosage}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {["frequency", "duration", "route"].map((key) => (
              <div key={key} className="space-y-1">
                <p className="font-bold text-xs uppercase tracking-wider text-[#7E4363] ml-2">
                  {key}
                </p>
                <input
                  type="text"
                  name={key}
                  value={form[key]}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, [key]: e.target.value }))
                  }
                  placeholder={`Enter ${key}`}
                  className="w-full bg-white rounded-xl px-4 py-2.5 border border-orange-100 focus:ring-2 focus:ring-[#7E4363] outline-none shadow-sm h-[45px]"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {["quantity", "startDate", "endDate"].map((key) => (
              <div key={key} className="space-y-1">
                <p className="font-bold text-xs uppercase tracking-wider text-[#7E4363] ml-2">
                  {key.replace("Date", " DATE")}
                </p>
                <input
                  type={key.includes("Date") ? "date" : "text"}
                  name={key}
                  value={form[key]}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, [key]: e.target.value }))
                  }
                  placeholder={key === "quantity" ? "Enter quantity" : ""}
                  className="w-full bg-white rounded-xl px-4 py-2.5 border border-orange-100 focus:ring-2 focus:ring-[#7E4363] outline-none shadow-sm h-[45px]"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Buttons */}
        <div className="flex justify-end gap-4 mt-6">
          <button
            type="button"
            onClick={handleAddMedicine}
            className="bg-green-600 text-white px-8 py-2.5 rounded-full font-bold shadow-md hover:bg-green-700 transition-all text-sm sm:text-base"
          >
            Add Record
          </button>
          <button
            type="button"
            onClick={close}
            className="bg-red-500 text-white px-8 py-2.5 rounded-full font-bold shadow-md hover:bg-red-600 transition-all text-sm sm:text-base"
          >
            Cancel
          </button>
        </div>

        {/* Medicine Table */}
        <div className="mt-8 overflow-hidden rounded-2xl border border-gray-200 shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm md:text-base whitespace-nowrap">
              <thead className="bg-[#14416D] text-white">
                <tr>
                  {[
                    "MEDICINE",
                    "DOSAGE",
                    "DURATION",
                    "QUANTITY",
                    "ROUTE",
                    "INSTRUCTION",
                    "START DATE",
                    "END DATE",
                    "ACTION",
                  ].map((head) => (
                    <th
                      key={head}
                      className="px-4 py-4 text-left font-semibold tracking-wider"
                    >
                      {head}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {treatments.length === 0 ? (
                  <tr>
                    <td
                      colSpan="8"
                      className="text-center py-12 text-gray-400 italic"
                    >
                      No medications prescribed for this patient yet.
                    </td>
                  </tr>
                ) : (
                  treatments.map((med) => (
                    <tr
                      key={med.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-4 py-4 font-medium text-gray-800">
                        {med.item_name}
                      </td>
                      <td className="px-4 py-4 text-gray-600">{med.dosage}</td>
                      <td className="px-4 py-4 text-gray-600">
                        {med.duration}
                      </td>
                      <td className="px-4 py-4 text-gray-600 font-bold">
                        {med.quantity}
                      </td>
                      <td className="px-4 py-4 text-gray-600">{med.route}</td>
                      <td className="px-4 py-4 text-xs font-bold text-[#7E4363]">
                        {med.instruction || "-"}
                      </td>
                      <td className="px-4 py-4 text-gray-600">
                        {med.start_date}
                      </td>
                      <td className="px-4 py-4 text-gray-600">
                        {med.end_date}
                      </td>
                      <td className="px-4 py-4">
                        <button
                          type="button"
                          onClick={() => handleDelete(med.id)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-all"
                          title="Remove Record"
                        >
                          <Trash2 size={20} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ✅ Kit Popup Modal */}
      {showKitModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
          <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 sm:p-10 animate-in zoom-in duration-200">
            <button
              type="button"
              onClick={() => setShowKitModal(false)}
              className="absolute top-5 right-5 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
            >
              <X size={24} />
            </button>
            <h1 className="text-2xl sm:text-3xl font-black mb-6 text-gray-800 uppercase tracking-tight">
              Select Kit
            </h1>
            <div className="space-y-6">
              <select
                className="w-full border border-gray-200 bg-gray-50 rounded-2xl p-4 text-lg font-medium focus:ring-4 focus:ring-[#7E4363]/10 focus:border-[#7E4363] outline-none transition-all appearance-none shadow-sm"
                value={selectedKit}
                onChange={(e) => setSelectedKit(e.target.value)}
              >
                <option value="">Select a pre-defined kit</option>
                {kits.map((kit) => (
                  <option key={kit.kitId} value={kit.kitId}>
                    {kit.kitName}
                  </option>
                ))}
              </select>

              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setShowKitModal(false)}
                  className="flex-1 bg-[#7E4363] text-white py-4 rounded-2xl text-lg font-bold hover:bg-[#6a3553] transition-all shadow-lg active:scale-95"
                >
                  Apply Kit
                </button>
                <button
                  type="button"
                  onClick={() => setShowKitModal(false)}
                  className="flex-1 bg-gray-100 text-gray-600 py-4 rounded-2xl text-lg font-bold hover:bg-gray-200 transition-all active:scale-95"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ✅ Special Instruction Popup */}
      {showInstructionPopup && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
          <div className="bg-white w-full max-w-4xl max-h-[90vh] rounded-3xl shadow-2xl p-6 sm:p-10 relative overflow-hidden flex flex-col animate-in slide-in-from-bottom duration-300">
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-2xl sm:text-3xl font-black text-gray-800 uppercase tracking-tight">
                SPECIAL INSTRUCTIONS
              </h1>
              <button
                type="button"
                onClick={() => setShowInstructionPopup(false)}
                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
              >
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto pr-4 custom-scrollbar">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-2">
                {[
                  "AVOID DUST",
                  "CONTROL OF DIABETES",
                  "SHAKE WELL",
                  "COTTON",
                  "HOT FOMENTATION",
                  "INJ 1",
                  "BRING MEDICINE PRESCRIPTION IN NEXT VISIT",
                  "DO NOT RUB EYES",
                  "CAUTIONED ABOUT STEROIDS",
                  "WARM FOMENTATION",
                  "PET ANIMALS",
                  "CHALAZION",
                  "MORNING 10 OR EVENING 5",
                  "INJ2",
                  "USE PROTECTION GLASSES",
                  "MASSAGE",
                  "PLANT",
                  "ALLERGY",
                  "MORNING 9",
                  "ALLERGY ENG",
                  "LID MASSAGE",
                  "CONTINUE OTHER PRESCRIBED MEDICINES",
                  "OINTMENT",
                  "COOL EYE MASK",
                  "3 TIMES HALF TEASPOON",
                  "COLD FOMENTATION",
                ].map((item, index) => (
                  <label
                    key={index}
                    className="flex items-center gap-3 p-2 hover:bg-orange-50 rounded-lg cursor-pointer group transition-all"
                  >
                    <input
                      type="checkbox"
                      className="w-5 h-5 accent-[#7E4363] rounded border-gray-300"
                      checked={selectedInstructions.includes(item)}
                      onChange={() => toggleInstruction(item)}
                    />
                    <span className="text-sm sm:text-base text-gray-700 font-medium group-hover:text-[#7E4363]">
                      {item}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-4 mt-10 pt-6 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setShowInstructionPopup(false)}
                className="px-8 py-3 bg-[#7E4363] text-white rounded-full font-bold shadow-lg hover:bg-[#6a3553] transition-all active:scale-95"
              >
                Save Instructions
              </button>
              <button
                type="button"
                onClick={() => setShowInstructionPopup(false)}
                className="px-8 py-3 bg-gray-100 text-gray-500 rounded-full font-bold hover:bg-gray-200 transition-all active:scale-95"
              >
                Discard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PrescribeMedi;
