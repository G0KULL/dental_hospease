import React, { useState, useEffect } from "react";
import { RotateCcw, Send } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

const AddOffer = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const API_BASE = import.meta.env.VITE_API_BASE;
  const { offer, mode } = location.state || {};
  const token = localStorage.getItem("token");

  const [formData, setFormData] = useState({
    discount_type: "",
    name: "",
    type: "",
    valid_from: "",
    valid_to: "",
    discount_percent: "",
    eligible_items: "",
    min_age: "",
    max_age: "",
    eligible_gender: "Male, Female, Others",
    remarks: "",
    company_id: "",
  });

  const [errors, setErrors] = useState({});
  const validateForm = () => {
    const newerror = {};
    if (!formData.name) {
      newerror.name = "Offer name is required";
    }

    if (!formData.type) {
      newerror.type = "Offer type is required";
    }

    if (!formData.valid_from) {
      newerror.valid_from = "Offer valid from is required";
    }

    if (!formData.valid_to) {
      newerror.valid_to = "Offer valid to is required";
    }

    if (!formData.discount_percent) {
      newerror.discount_percent = "Offer discount percent is required";
    }

    if (!formData.discount_type) {
      newerror.discount_type = "Offer discount type is required";
    }

    if (!formData.eligible_items) {
      newerror.eligible_items = "Offer eligible items is required";
    }

    if (!formData.min_age) {
      newerror.min_age = "Offer min age is required";
    }

    if (!formData.max_age) {
      newerror.max_age = "Offer max age is required";
    }

    if (formData.min_age > formData.max_age) {
      newerror.max_age = "Offer max age must be greater than min age";
    }

    if (formData.valid_from > formData.valid_to) {
      newerror.valid_to = "Offer valid to must be greater than valid from";
    }

    if (formData.discount_percent > 100) {
      newerror.discount_percent =
        "Offer discount percent must be less than 100";
    }
    if (formData.discount_percent < 0) {
      newerror.discount_percent =
        "Offer discount percent must be greater than 0";
    }
    if (
      formData.discount_type === "PERCENTAGE" &&
      formData.discount_percent > 100
    ) {
      newerror.discount_percent =
        "Offer discount percent must be less than 100";
    }
    if (
      formData.discount_type === "AMOUNT" &&
      formData.discount_percent > 100
    ) {
      newerror.discount_percent =
        "Offer discount percent must be less than 100";
    }
    if (!formData.eligible_items) {
      newerror.eligible_items = "Offer eligible items is required";
    }
    if (!formData.eligible_gender) {
      newerror.eligible_gender = "Offer eligible gender is required";
    }

    if (!formData.company_id) {
      newerror.company_id = "Offer company id is required";
    }

    return newerror;
  };

  const [companies, setCompanies] = useState([]);
  const fetchCompanies = async () => {
    try {
      const response = await fetch(`${API_BASE}/companies/`, {
        headers: {
          Authorization: `Bearer ${token}`, // ✅ add this
        },
      });
      if (!response.ok) throw new Error("Failed to fetch companies");
      const data = await response.json();
      // Filter for active companies only
      const activeCompanies = data.filter((c) => c.status === "ACTIVE");
      setCompanies(activeCompanies);
    } catch (error) {
      console.error("Error fetching companies:", error);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  // Load offer data when editing or viewing
  useEffect(() => {
    if (offer && (mode === "edit" || mode === "view")) {
      setFormData({
        name: offer.offer_name || "",
        type: offer.offer_type || "",
        valid_from: offer.offer_validfrom || "",
        valid_to: offer.offer_validto || "",
        discount_percent: offer.offer_discount || "",
        discount_type: offer.discount_type || "", // Back to discount_type
        eligible_items: offer.offer_eligibile_items || "",
        min_age: offer.offer_min_eligible || "",
        max_age: offer.offer_max_eligible || "",
        eligible_gender:
          offer.offer_gender === "All" || !offer.offer_gender
            ? "Male, Female, Others"
            : offer.offer_gender,
        remarks: offer.offer_remarks || "",
        company_id: offer.company_id || "",
      });
    }
  }, [offer, mode]);

  const handleChange = (e) => {
    let { name, value } = e.target;
    if (name === "eligible_gender" && value === "All") {
      value = "Male, Female, Others";
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleReset = () => {
    setFormData({
      discount_type: "",
      name: "",
      type: "",
      valid_from: "",
      valid_to: "",
      discount_percent: "",
      eligible_items: "",
      min_age: "",
      max_age: "",
      eligible_gender: "Male, Female, Others",
      remarks: "",
      company_id: "",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const error = validateForm();
    setErrors(error);
    if (Object.keys(error).length > 0) {
      Swal.fire({
        icon: "error",
        title: "Invalid Form Data",
        text: "Please fill in all required fields.",
      });
      return;
    }

    const payload = {
      offer_name: formData.name,
      offer_type: formData.type,
      offer_validfrom: formData.valid_from,
      offer_validto: formData.valid_to,
      offer_discount: formData.discount_percent,
      discount_type: formData.discount_type, // Correct key
      offer_eligibile_items: formData.eligible_items,
      offer_max_eligible: formData.max_age,
      offer_min_eligible: formData.min_age,
      offer_gender: formData.eligible_gender,
      offer_remarks: formData.remarks,
      company_id: formData.company_id,
    };

    const method = mode === "edit" ? "PUT" : "POST";
    const url =
      mode === "edit"
        ? `${API_BASE}/offers/${offer.id}`
        : `${API_BASE}/offers/`;

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to submit offer");

      Swal.fire({
        icon: "success",
        title: "Offer Created Successfully",
        showConfirmButton: false,
        timer: 1500,
      });
      navigate("/OfferPage");
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Failed to Create Offer",
        text: error.message,
      });
    }
  };

  const isView = mode === "view";

  return (
    <div className="mt-10 mx-auto p-6 max-w-6xl">
      <h2 className="text-3xl font-bold mb-6">
        {mode === "view"
          ? "View Offer"
          : offer
            ? "Edit Offer"
            : "Add New Offer"}
      </h2>
      <form
        onSubmit={handleSubmit}
        className="bg-[#F7DACD] p-4 sm:p-8 rounded-xl shadow-inner space-y-8"
      >
        {/* Row 1 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block mb-1 font-medium text-gray-800">
              Company*
            </label>
            <select
              name="company_id"
              value={formData.company_id}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  company_id: parseInt(e.target.value),
                })
              }
              disabled={isView}
              className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none bg-white transition-all"
            >
              <option value="">Select Company</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {errors.company_id && (
              <p className="text-red-500 text-sm mt-1">{errors.company_id}</p>
            )}
          </div>

          <div>
            <Input
              label="Offer Name*"
              name="name"
              value={formData.name}
              onChange={handleChange}
              readOnly={isView}
            />
            {errors.name && (
              <p className="text-red-500 text-sm mt-1">{errors.name}</p>
            )}
          </div>
          <div>
            <Input
              label="Type*"
              name="type"
              value={formData.type}
              onChange={handleChange}
              readOnly={isView}
            />
            {errors.type && (
              <p className="text-red-500 text-sm mt-1">{errors.type}</p>
            )}
          </div>
        </div>

        {/* Row 2 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <Input
              type="date"
              label="Valid From*"
              name="valid_from"
              value={formData.valid_from}
              onChange={handleChange}
              readOnly={isView}
            />
            {errors.valid_from && (
              <p className="text-red-500 text-sm mt-1">{errors.valid_from}</p>
            )}
          </div>
          <div>
            <Input
              type="date"
              label="Valid To*"
              name="valid_to"
              value={formData.valid_to}
              onChange={handleChange}
              rea
              dOnly={isView}
            />
            {errors.valid_to && (
              <p className="text-red-500 text-sm mt-1">{errors.valid_to}</p>
            )}
          </div>
          <div>
            <label className="block text-gray-800 font-medium mb-1">
              Discount Type*
            </label>
            <select
              name="discount_type"
              value={formData.discount_type}
              onChange={handleChange}
              disabled={isView}
              className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none bg-white transition-all"
            >
              <option value="">Select</option>
              <option value="Percentage">Percentage</option>
              <option value="Amount">Amount</option>
            </select>
            {errors.discount_type && (
              <p className="text-red-500 text-sm mt-1">
                {errors.discount_type}
              </p>
            )}
          </div>
          <div>
            <Input
              type="number"
              label="Discount*"
              name="discount_percent"
              value={formData.discount_percent}
              onChange={handleChange}
              readOnly={isView}
            />
            {errors.discount_percent && (
              <p className="text-red-500 text-sm mt-1">
                {errors.discount_percent}
              </p>
            )}
          </div>
        </div>

        {/* Row 3 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-gray-800 font-medium mb-1">
              Eligible Items/Services*
            </label>
            <select
              name="eligible_items"
              value={formData.eligible_items}
              onChange={handleChange}
              disabled={isView}
              className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none bg-white transition-all"
            >
              <option value="">Select</option>
              <option value="Appointment">Appointment</option>
              <option value="Opticals">Opticals</option>
              <option value="Medicines">Medicines</option>
              <option value="Procedures">Procedures</option>
              <option value="Others">Others</option>
            </select>
            {errors.eligible_items && (
              <p className="text-red-500 text-sm mt-1">
                {errors.eligible_items}
              </p>
            )}
          </div>

          <div>
            <label className="block text-gray-800 font-medium mb-1">
              Eligible Age*
            </label>
            <div className="flex gap-2">
              <div>
                <input
                  type="number"
                  placeholder="Min"
                  name="min_age"
                  value={formData.min_age}
                  onChange={handleChange}
                  readOnly={isView}
                  className="w-1/2 border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none bg-white transition-all"
                />
                {errors.min_age && (
                  <p className="text-red-500 text-sm mt-1">{errors.min_age}</p>
                )}
              </div>
              <div>
                <input
                  type="numbe r"
                  placeholder="Max"
                  name="max_age"
                  value={formData.max_age}
                  onChange={handleChange}
                  readOnly={isView}
                  className="w-1/2 border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none bg-white transition-all"
                />
                {errors.max_age && (
                  <p className="text-red-500 text-sm mt-1">{errors.max_age}</p>
                )}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-gray-800 font-medium mb-1">
              Eligible Gender*
            </label>
            <select
              name="eligible_gender"
              value={
                formData.eligible_gender === "Male, Female, Others"
                  ? "All"
                  : formData.eligible_gender
              }
              onChange={handleChange}
              disabled={isView}
              className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none bg-white transition-all"
            >
              <option value="">Select</option>
              <option value="All">All</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Others">Others</option>
            </select>
            {errors.eligible_gender && (
              <p className="text-red-500 text-sm mt-1">
                {errors.eligible_gender}
              </p>
            )}
          </div>
        </div>

        {/* Remarks */}
        <Input
          label="Remarks"
          name="remarks"
          value={formData.remarks}
          onChange={handleChange}
          readOnly={isView}
          width="w-full md:w-1/3"
        />

        {mode !== "view" && (
          <div className="flex justify-end gap-4 mt-6">
            <button
              type="reset"
              onClick={handleReset}
              className="px-8 py-2.5 bg-[#7E4363] text-white rounded-lg transition hover:bg-[#6a3553] shadow-md font-semibold flex items-center gap-2"
            >
              <RotateCcw size={18} /> RESET
            </button>
            <button
              type="submit"
              className="px-8 py-2.5 bg-[#7E4363] text-white rounded-lg transition hover:bg-[#6a3553] shadow-md font-semibold flex items-center gap-2"
            >
              <Send size={18} /> {mode === "edit" ? "UPDATE" : "SUBMIT"}
            </button>
          </div>
        )}
      </form>
    </div>
  );
};

const Input = ({
  label,
  name,
  value,
  onChange,
  type = "text",
  width = "w-full",
  readOnly = false,
}) => (
  <div className={width}>
    <label className="block text-gray-800 font-medium mb-1">{label}</label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      readOnly={readOnly}
      className={`w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#7E4363] outline-none bg-white transition-all ${
        readOnly ? "cursor-default text-gray-600" : ""
      }`}
    />
  </div>
);

export default AddOffer;
