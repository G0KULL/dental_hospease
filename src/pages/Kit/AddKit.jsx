import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Trash2 } from "lucide-react";
import Swal from "sweetalert2";

export default function AddKit() {
  const API_BASE = import.meta.env.VITE_API_BASE;
  const navigate = useNavigate();
  const location = useLocation();

  // Get mode and kitId from navigation state
  const mode = location.state?.mode || "create"; // "create", "edit", or "view"
  const kitId = location.state?.kitId;

  const [formData, setFormData] = useState({
    company_id: "",
    companyName: "",
    kitId: "",
    kitName: "",
    reason: "",
  });

  const [medicines, setMedicines] = useState([]);
  const [medicineForm, setMedicineForm] = useState({
    medicine_id: "",
    dosage: "",
    frequency: "",
    duration: "",
    route: "",
    medQuantity: "",
  });

  const [companies, setCompanies] = useState([]);
  const [availableMedicines, setAvailableMedicines] = useState([]);
  const [loading, setLoading] = useState(false);

  // Determine if form should be disabled (view mode)
  const isViewMode = mode === "view";
  const isEditMode = mode === "edit";

  // Fetch companies and medicines on mount
  useEffect(() => {
    const token = localStorage.getItem("token");

    fetch(`${API_BASE}/companies`, {
      headers: { Authorization: token ? `Bearer ${token}` : "" },
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          // Filter for active companies only
          const activeCompanies = data.filter((c) => c.status === "ACTIVE");
          setCompanies(activeCompanies);
        } else {
          setCompanies([]);
        }
      })
      .catch((err) => {
        console.error("Failed to fetch companies:", err);
        setCompanies([]);
      });

    fetch(`${API_BASE}/medicines`, {
      headers: { Authorization: token ? `Bearer ${token}` : "" },
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setAvailableMedicines(data);
        else setAvailableMedicines([]);
      })
      .catch((err) => {
        console.error("Failed to fetch medicines:", err);
        setAvailableMedicines([]);
      });
  }, []);

  // Fetch kit data if in edit or view mode
  useEffect(() => {
    if ((isEditMode || isViewMode) && kitId) {
      fetchKitData(kitId);
    }
  }, [kitId, isEditMode, isViewMode]);

  const fetchKitData = async (id) => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/kits/${id}`, {
        headers: { Authorization: token ? `Bearer ${token}` : "" },
      });

      if (!res.ok) {
        throw new Error(`Failed to fetch kit: ${res.status}`);
      }

      const data = await res.json();

      // Populate form data
      setFormData({
        company_id: data.company_id || "",
        companyName: data.companyName || "",
        kitId: data.kitId || "",
        kitName: data.kitName || "",
        reason: data.reason || "",
      });

      // Populate medicines
      if (data.medicines && Array.isArray(data.medicines)) {
        setMedicines(data.medicines);
      }
    } catch (err) {
      console.error("Error fetching kit:", err);
      Swal.fire("Error", "Failed to load kit data: " + err.message, "error");
      navigate("/KitPage");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    if (isViewMode) return;
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleMedicineChange = (e) => {
    if (isViewMode) return;
    const { name, value } = e.target;
    setMedicineForm({ ...medicineForm, [name]: value });
  };

  const handleAddMedicine = () => {
    if (isViewMode) return;

    const requiredFields = [
      "medicine_id",
      "dosage",
      "frequency",
      "duration",
      "route",
      "medQuantity",
    ];

    for (let field of requiredFields) {
      if (!medicineForm[field]) {
        Swal.fire(
          "Warning",
          "Please fill all medicine fields before adding!",
          "warning",
        );
        return;
      }
    }

    setMedicines([...medicines, medicineForm]);
    setMedicineForm({
      medicine_id: "",
      dosage: "",
      frequency: "",
      duration: "",
      route: "",
      medQuantity: "",
    });
  };

  const handleDeleteMedicine = (index) => {
    if (isViewMode) return;
    setMedicines(medicines.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (isViewMode) return;

    if (
      !formData.company_id ||
      !formData.kitId ||
      !formData.kitName ||
      !formData.reason
    ) {
      Swal.fire("Warning", "Please fill all kit details!", "warning");
      return;
    }

    if (medicines.length === 0) {
      Swal.fire("Warning", "Please add at least one medicine!", "warning");
      return;
    }

    // Add medicine names from availableMedicines
    const medicinesWithNames = medicines.map((med) => {
      const medObj = availableMedicines.find(
        (m) => m.id === parseInt(med.medicine_id),
      );
      return {
        ...med,
        name: medObj?.name || "",
      };
    });

    const payload = {
      company_id: formData.company_id,
      kitId: formData.kitId,
      kitName: formData.kitName,
      reason: formData.reason,
      medicines: medicinesWithNames,
    };

    try {
      const token = localStorage.getItem("token");
      const url = isEditMode ? `${API_BASE}/kits/${kitId}` : `${API_BASE}/kits`;

      const method = isEditMode ? "PUT" : "POST";

      const res = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Error ${res.status}: ${errorText}`);
      }

      const data = await res.json();
      console.log("Saved Kit:", data);
      await Swal.fire(
        "Success",
        isEditMode ? "Kit updated successfully!" : "Kit created successfully!",
        "success",
      );
      navigate("/KitPage");
    } catch (err) {
      console.error("Save error:", err);
      Swal.fire("Error", "Failed to save kit: " + err.message, "error");
    }
  };

  const handleCancel = () => navigate("/KitPage");

  if (loading) {
    return (
      <div className="max-w-8xl mx-auto p-8 mt-10">
        <div className="text-xl">Loading kit data...</div>
      </div>
    );
  }

  return (
    <div className="max-w-8xl mx-auto p-8 mt-10">
      <h2 className="text-3xl font-bold mb-6">
        {isViewMode
          ? "View Medicine Kit"
          : isEditMode
            ? "Edit Medicine Kit"
            : "Add New Medicine Kit"}
      </h2>

      {/* Kit Info */}
      <div className="bg-[#F7DACD] p-4 sm:p-8 rounded-xl shadow-inner grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
        <div>
          <p>Company</p>
          <select
            name="company_id"
            value={formData.company_id}
            onChange={handleChange}
            disabled={isViewMode}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none disabled:bg-gray-200 disabled:cursor-not-allowed"
          >
            <option value="">Select Company</option>
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <p>Kit ID</p>
          <input
            name="kitId"
            value={formData.kitId}
            onChange={handleChange}
            disabled={isViewMode}
            placeholder="Kit ID"
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none disabled:bg-gray-200 disabled:cursor-not-allowed"
          />
        </div>
        <div>
          <p>Kit Name</p>
          <input
            name="kitName"
            value={formData.kitName}
            onChange={handleChange}
            disabled={isViewMode}
            placeholder="Kit Name"
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none disabled:bg-gray-200 disabled:cursor-not-allowed"
          />
        </div>
        <div>
          <p>Reason</p>
          <input
            name="reason"
            value={formData.reason}
            onChange={handleChange}
            disabled={isViewMode}
            placeholder="Reason"
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none disabled:bg-gray-200 disabled:cursor-not-allowed"
          />
        </div>
      </div>

      {/* Medicine Inputs - Hidden in view mode */}
      {!isViewMode && (
        <>
          <div className="bg-[#F7DACD] p-4 sm:p-8 mt-6 rounded-xl shadow-inner grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-4">
            <div>
              <p>Medicine</p>
              <select
                name="medicine_id"
                value={medicineForm.medicine_id}
                onChange={handleMedicineChange}
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
              >
                <option value="">Select Medicine</option>
                {availableMedicines.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <p>Dosage</p>
              <input
                name="dosage"
                value={medicineForm.dosage}
                onChange={handleMedicineChange}
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
              />
            </div>
            <div>
              <p>Frequency</p>
              <input
                name="frequency"
                value={medicineForm.frequency}
                onChange={handleMedicineChange}
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
              />
            </div>
            <div>
              <p>Duration</p>
              <input
                name="duration"
                value={medicineForm.duration}
                onChange={handleMedicineChange}
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
              />
            </div>
            <div>
              <p>Route</p>
              <input
                name="route"
                value={medicineForm.route}
                onChange={handleMedicineChange}
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
              />
            </div>
            <div>
              <p>Quantity</p>
              <input
                name="medQuantity"
                type="number"
                value={medicineForm.medQuantity}
                onChange={handleMedicineChange}
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none"
              />
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-4 mt-6">
            <button
              onClick={handleAddMedicine}
              className="px-8 py-2.5 bg-gray-500 text-white rounded-lg transition hover:bg-gray-600 shadow-md font-semibold"
            >
              ADD MEDICINE
            </button>
            <button
              onClick={handleSave}
              className="px-8 py-2.5 bg-[#7E4363] text-white rounded-lg transition hover:bg-[#6a3553] shadow-md font-semibold"
            >
              {isEditMode ? "UPDATE" : "SUBMIT"}
            </button>
            <button
              onClick={handleCancel}
              className="px-8 py-2.5 bg-[#7E4363] text-white rounded-lg transition hover:bg-[#6a3553] shadow-md font-semibold"
            >
              CANCEL
            </button>
          </div>
        </>
      )}

      {/* View mode button */}
      {isViewMode && (
        <div className="flex gap-4 mt-6">
          <button
            onClick={handleCancel}
            className="px-8 py-2.5 bg-[#7E4363] text-white rounded-lg transition hover:bg-[#6a3553] shadow-md font-semibold"
          >
            BACK TO LIST
          </button>
        </div>
      )}

      {/* Medicine Table */}
      {medicines.length > 0 && (
        <div className="overflow-x-auto mt-6">
          <table className="min-w-full border border-gray-300 rounded">
            <thead className="bg-black text-white">
              <tr>
                {[
                  "Medicine",
                  "Dosage",
                  "Frequency",
                  "Duration",
                  "Route",
                  "Quantity",
                  !isViewMode && "Action",
                ]
                  .filter(Boolean)
                  .map((h) => (
                    <th key={h} className="px-2 py-1">
                      {h}
                    </th>
                  ))}
              </tr>
            </thead>
            <tbody>
              {medicines.map((med, idx) => {
                const medObj = availableMedicines.find(
                  (m) => m.id === parseInt(med.medicine_id),
                );
                return (
                  <tr key={idx} className="bg-white border-b">
                    <td className="px-2 py-1">{medObj?.name || med.name}</td>
                    <td className="px-2 py-1">{med.dosage}</td>
                    <td className="px-2 py-1">{med.frequency}</td>
                    <td className="px-2 py-1">{med.duration}</td>
                    <td className="px-2 py-1">{med.route}</td>
                    <td className="px-2 py-1">{med.medQuantity}</td>
                    {!isViewMode && (
                      <td className="px-2 py-1 text-center">
                        <button
                          onClick={() => handleDeleteMedicine(idx)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
