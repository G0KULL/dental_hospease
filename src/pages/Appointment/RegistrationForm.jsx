import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import StatusTracker from "./StatusTracker";
import Swal from "sweetalert2";

export default function RegistrationForm({
  doctors: parentDoctors,
  doctorsLoading: parentDoctorsLoading,
  doctorsError: parentDoctorsError,
  offers: parentOffers,
  readOnlyDoctor = false,
}) {
  const today = new Date().toISOString().split("T")[0];
  const navigate = useNavigate();
  const API_BASE = import.meta.env.VITE_API_BASE;

  // Get user info from localStorage
  const userCompanyId = localStorage.getItem("company_id");
  const userCompanyName = localStorage.getItem("company_name") || "";
  const token = localStorage.getItem("token");
  const [companies, setCompanies] = useState([]);
  const userRole = localStorage.getItem("role");
  const [tokenNumber, setTokenNumber] = useState("");
  const [pincodeLoading, setPincodeLoading] = useState(false);

  const [phoneResults, setPhoneResults] = useState([]);
  const [selectedPatientId, setSelectedPatientId] = useState("");

  const location = useLocation();
  const { appointment, mode } = location.state || {};
  const fetchToken = async (doctorId, date) => {
    if (!doctorId || !date) return;

    try {
      const res = await fetch(
        `${API_BASE}/generate-token/${doctorId}?visitDate=${date}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (!res.ok) throw new Error(`Failed to fetch token: ${res.status}`);

      const data = await res.json();
      setTokenNumber(data.token);
      // ✅ Also update formData.tokenNo so backend receives it
      setFormData((prev) => ({ ...prev, tokenNo: data.token }));
    } catch (err) {
      console.error("Token fetch error:", err);
      setTokenNumber(""); // clear token if API fails
      setFormData((prev) => ({ ...prev, tokenNo: "" }));
    }
  };

  const role = localStorage.getItem("role");
  const loggedInUserId = parseInt(localStorage.getItem("user_id"));

  const [formData, setFormData] = useState({
    uhid: "",
    patientType: "General",
    fullName: "",
    gender: "",
    dob: "",
    age: 0,
    bloodGroup: "",
    mobile: "",
    alternateNumber: "",
    email: "",
    address: "",
    aadhar: "",
    emiratesId: "",
    city: "",
    state: "",
    pin: "",
    reference: "",
    valid: "",
    billingType: "",
    registrationDate: today,
    visitDate: today,
    doctorId: "",
    company_id: userCompanyId, // Auto-assign company
    tokenNo: "",
    offerName: "",
    intime: new Date().toISOString(),
  });

  const initialFormData = {
    uhid: "",
    patientType: "General",
    fullName: "",
    gender: "",
    dob: "",
    age: 0,
    bloodGroup: "",
    mobile: "",
    alternateNumber: "",
    email: "",
    address: "",
    aadhar: "",
    emiratesId: "",
    city: "",
    state: "",
    pin: "",
    reference: "",
    valid: "",
    billingType: "",
    registrationDate: today,
    visitDate: today,
    doctorId: "",
    company_id: userCompanyId, // Auto-assign company
    tokenNo: "",
    offerName: "",
    intime: new Date().toISOString(),
  };

  const initialBilling = {
    registrationFee: mode === "edit" ? "" : "100", // Default registration fee for new appointments
    consultationFee: "",
    Discount: "",
    totalAmount: 0,
    paymentStatus: "",
    paymentMethod: "",
    amountPaid: "",
    returnAmount: 0,
    transactionId: "",
    transactionDate: "",
  };

  const resetForm = () => {
    setFormData(initialFormData);
    setBilling(initialBilling);
    setTokenNumber("");
    setSelectedPatientId("");
    setPhoneResults([]);
    setErrors({});
    setSuccess(false);
    setAppointmentStatus("Expected");
    setStatusTimeline([]);
    setProfileImage(null);
    setUhidExists(false);
  };

  const handleBookAnother = async () => {
    const id = savedAppointmentId || appointment?.id;
    if (id) {
      try {
        await fetch(`${API_BASE}/appointments/${id}/status`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: "Expected" }),
        });
      } catch (err) {
        console.error("Error updating status to Expected:", err);
      }
    }
    resetForm();
    setShowPopup(false);
  };

  const handleReadyToVisit = async () => {
    const id = savedAppointmentId || appointment?.id;
    if (id) {
      try {
        await fetch(`${API_BASE}/appointments/${id}/status`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: "On Lounge" }),
        });
      } catch (err) {
        console.error("Error updating status:", err);
      }
    }
    setShowPopup(false);
    navigate("/appointment", { state: { activeTab: "onLounge" } });
  };

  const handlePrint = () => {
    setShowPrintForm(true);
  };

  useEffect(() => {
    if (appointment) {
      setFormData({
        uhid: appointment.uhid || "",
        phoneSearch: appointment.phoneSearch || "",
        patientType: appointment.patient_type || "General",
        fullName: appointment.fullName || "",
        gender: appointment.gender || "",
        dob: appointment.dob || "",
        age: appointment.age || "",
        bloodGroup: appointment.bloodGroup || "",
        mobile: appointment.mobile || "",
        alternateNumber: appointment.alternateNumber || "",
        email: appointment.email || "",
        address: appointment.address || "",
        aadhar: appointment.aadhar || "",
        emiratesId: appointment.emiratesId || "",
        city: appointment.city || "",
        state: appointment.state || "",
        pin: appointment.pin || "",
        reference: appointment.reference || "",
        valid: appointment.valid || "",
        billingType: appointment.billingType || "",
        registrationDate: appointment.registrationDate || today,
        visitDate: appointment.visitDate || "",
        doctorId: appointment.doctor_id || "",
        company_id:
          userRole === "super_admin"
            ? appointment.company_id || ""
            : userCompanyId,
        tokenNo: appointment.tokenNo || "",
        offerName: appointment.offerName || "",
        intime: appointment.intime || new Date().toISOString(),
      });

      // Check if consultation is complete by fetching optometry data
      const checkConsultationStatus = async () => {
        try {
          const res = await fetch(
            `${API_BASE}/optometrys/?appointment_id=${appointment.id}`,
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          );
          const optometryData = await res.json();

          // If optometry exists for this appointment, patient has done consultation
          const isConsulted =
            Array.isArray(optometryData) && optometryData.length > 0;
          const paymentStatusValue = isConsulted
            ? "Consulted"
            : "Not Consulted";

          setBilling({
            registrationFee: appointment.registrationFee || "",
            consultationFee: appointment.consultationFee || "",
            Discount: appointment.Discount || "",
            totalAmount: appointment.totalAmount || 0,
            paymentStatus: paymentStatusValue,
            paymentMethod: appointment.paymentMethod || "",
            amountPaid: appointment.amountPaid || "",
            returnAmount: appointment.returnAmount || "",
            transactionId: appointment.transactionId || "",
            transactionDate: appointment.transactionDate || "",
          });
        } catch (error) {
          console.error("Error checking consultation status:", error);
          // Fallback to default if API fails
          setBilling({
            registrationFee: appointment.registrationFee || "",
            consultationFee: appointment.consultationFee || "",
            Discount: appointment.Discount || "",
            totalAmount: appointment.totalAmount || 0,
            paymentStatus: appointment.paymentStatus || "",
            paymentMethod: appointment.paymentMethod || "",
            amountPaid: appointment.amountPaid || "",
            returnAmount: appointment.returnAmount || "",
            transactionId: appointment.transactionId || "",
            transactionDate: appointment.transactionDate || "",
          });
        }
      };

      checkConsultationStatus();
    }
  }, [appointment, API_BASE, token]);

  // 🔹 Determine active company (single source of truth)
  const selectedCompanyId =
    userRole === "super_admin" ? formData.company_id : userCompanyId;

  // Fetch appointment status and timeline
  useEffect(() => {
    if (appointment?.id) {
      const fetchAppointmentStatus = async () => {
        try {
          const res = await fetch(
            `${API_BASE}/appointments/${appointment.id}`,
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          );
          if (res.ok) {
            const data = await res.json();
            setAppointmentStatus(data.status || "On Lounge");
            setStatusTimeline(data.status_timeline || []);
          }
        } catch (err) {
          console.error("Error fetching appointment status:", err);
        }
      };
      fetchAppointmentStatus();
    }
  }, [appointment?.id, API_BASE, token]);

  const [uhidExists, setUhidExists] = useState(false);
  const [errors, setErrors] = useState({});
  const [doctors, setDoctors] = useState(parentDoctors ?? []);
  const [doctorsLoading, setDoctorsLoading] = useState(!!parentDoctorsLoading);
  const [doctorsError, setDoctorsError] = useState(parentDoctorsError ?? null);
  const [profileImage, setProfileImage] = useState(null);
  const [success, setSuccess] = useState(false);
  const [appointmentStatus, setAppointmentStatus] = useState("Expected");
  const [statusTimeline, setStatusTimeline] = useState([]);
  const [billing, setBilling] = useState({
    registrationFee: mode === "edit" ? "" : "100", // Default registration fee for new appointments
    consultationFee: "",
    Discount: "",
    totalAmount: 0,
    paymentStatus: "",
    paymentMethod: "",
    amountPaid: "",
    returnAmount: 0,
    transactionId: "",
    transactionDate: today,
  });

  const [showPopup, setShowPopup] = useState(false);
  const [showPrintForm, setShowPrintForm] = useState(false);
  const [savedAppointmentId, setSavedAppointmentId] = useState(null);

  // NEW: Function to fetch city and state from pincode
  const handlePincodeSearch = async (pincode) => {
    // Validate pincode format (6 digits for India)
    if (!pincode || pincode.length !== 6 || !/^\d{6}$/.test(pincode)) {
      return;
    }

    setPincodeLoading(true);
    try {
      // Using Indian Postal Pincode API
      const response = await fetch(
        `https://api.postalpincode.in/pincode/${pincode}`,
      );
      const data = await response.json();

      if (
        data &&
        data[0]?.Status === "Success" &&
        data[0]?.PostOffice?.length > 0
      ) {
        const postOffice = data[0].PostOffice[0];

        setFormData((prev) => ({
          ...prev,
          city: `${postOffice.Name}, ${postOffice.District}` || "",
          state: postOffice.State || "",
        }));
      } else {
        // If pincode not found, clear city and state
        // If pincode not found, clear city and state
        Swal.fire(
          "Warning",
          "⚠️ Invalid pincode or pincode not found",
          "warning",
        );
        setFormData((prev) => ({
          ...prev,
          city: "",
          state: "",
        }));
      }
    } catch (error) {
      console.error("Pincode lookup error:", error);
      console.error("Pincode lookup error:", error);
      Swal.fire("Error", "❌ Failed to fetch location details", "error");
    } finally {
      setPincodeLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.patientType) {
      newErrors.patientType = "Patient type is required.";
    }

    if (
      formData.alternateNumber &&
      !/^[6-9]\d{9}$/.test(formData.alternateNumber)
    ) {
      newErrors.alternateNumber = "Invalid alternate number.";
    }

    if (
      !formData.company_id ||
      String(formData.company_id).trim() === "" ||
      String(formData.company_id) === "0" ||
      String(formData.company_id).toLowerCase() === "null" ||
      String(formData.company_id).toLowerCase() === "undefined"
    ) {
      newErrors.company_id = "Company selection is required.";
    }

    if (
      formData.pin &&
      (formData.pin.length !== 6 || !/^\d{6}$/.test(formData.pin))
    ) {
      newErrors.pin = "Pincode must be 6 digits.";
    }

    if (!formData.doctorId) {
      newErrors.doctorId = "Doctor selection is required.";
    }

    if (!formData.fullName || formData.fullName.trim().length < 2) {
      newErrors.fullName =
        "Name is required and should be at least 2 characters.";
    }
    if (!formData.gender) {
      newErrors.gender = "Gender is required.";
    }

    if (formData.aadhar && !/^\d{12}$/.test(formData.aadhar)) {
      newErrors.aadhar = "Aadhar must be 12 digits.";
    }

    if (
      formData.emiratesId &&
      !/^[A-Z0-9]{3}-[0-9]{4}-[0-9]{7}-[0-9]{1}$/.test(formData.emiratesId)
    ) {
      newErrors.emiratesId = "Emirates ID format is invalid.";
    }

    if (
      !formData.age ||
      isNaN(formData.age) ||
      parseInt(formData.age, 10) <= 0
    ) {
      newErrors.age = "Valid age is required.";
    }

    if (!formData.address || formData.address.trim().length < 5) {
      newErrors.address =
        "Address is required and should be at least 5 characters.";
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Invalid email format.";
    }
    if (!formData.mobile) {
      newErrors.mobile = "Contact number is required.";
    } else if (
      !/^\+?\d{0,4}?[-\s()]?\d{6,15}$/.test(formData.mobile.replace(/\s+/g, ""))
    ) {
      newErrors.mobile = "Phone must be 10–15 digits.";
    }
    return newErrors;
  };

  const dobFromAge = (age) => {
    const years = parseInt(age, 10);
    if (Number.isNaN(years)) return "";
    const d = new Date();
    d.setFullYear(d.getFullYear() - years);
    return d.toISOString().split("T")[0];
  };

  const ageFromDob = (dob) => {
    if (!dob) return "";
    const birth = new Date(dob);
    if (Number.isNaN(birth.getTime())) return "";
    const todayDate = new Date();
    let age = todayDate.getFullYear() - birth.getFullYear();
    const m = todayDate.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && todayDate.getDate() < birth.getDate())) {
      age--;
    }
    return String(age >= 0 ? age : 0);
  };

  const calculateRegistrationFee = async (patientId) => {
    if (!patientId || !formData.visitDate) {
      setBilling((prev) => ({ ...prev, registrationFee: "100" }));
      return;
    }

    try {
      const params = new URLSearchParams({
        patient_id: patientId,
        visit_date: formData.visitDate,
      });

      if (mode === "edit" && appointment?.id) {
        params.append("appointment_id", appointment.id);
      }

      const res = await fetch(
        `${API_BASE}/appointments/calculate-registration-fee?${params}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (!res.ok) {
        setBilling((prev) => ({ ...prev, registrationFee: "100" }));
        return;
      }

      const data = await res.json();
      setBilling((prev) => ({
        ...prev,
        registrationFee: data.registration_fee.toString(),
      }));
    } catch (error) {
      console.error("Registration fee calculation error:", error);
      setBilling((prev) => ({ ...prev, registrationFee: "100" }));
    }
  };

  const autoSelectOffer = (currentFormData) => {
    if (offers.length === 0) return;

    const patientAge = parseInt(currentFormData.age, 10);
    const patientGender = currentFormData.gender;

    if (!patientAge || !patientGender) return; // Need both age and gender

    // Find offers that match eligibility criteria
    const eligibleOffers = offers.filter((offer) => {
      // Check age eligibility
      const minAge = offer.offer_min_eligible;
      const maxAge = offer.offer_max_eligible;
      const ageEligible =
        !minAge || !maxAge || (patientAge >= minAge && patientAge <= maxAge);

      // Check gender eligibility
      const offerGender = offer.offer_gender;
      const genderEligible =
        offerGender === "All" ||
        offerGender === "Male, Female, Others" ||
        offerGender === patientGender;

      return ageEligible && genderEligible;
    });

    if (eligibleOffers.length > 0) {
      // Select the offer with the highest discount (percentage first, then amount)
      const bestOffer = eligibleOffers.reduce((best, current) => {
        const bestValue = parseFloat(best.offer_discount) || 0;
        const currentValue = parseFloat(current.offer_discount) || 0;

        if (
          best.discount_type === "Percentage" &&
          current.discount_type !== "Percentage"
        ) {
          return best;
        } else if (
          current.discount_type === "Percentage" &&
          best.discount_type !== "Percentage"
        ) {
          return current;
        } else {
          return currentValue > bestValue ? current : best;
        }
      });

      // Auto-select the best offer
      setFormData((prev) => ({ ...prev, offerName: bestOffer.offer_name }));
    }
  };

  const applyOfferDiscount = (offerName, currentFormData) => {
    if (!offerName) {
      // Clear discount if no offer selected
      setBilling((prev) => ({ ...prev, Discount: "" }));
      return;
    }

    const selectedOffer = offers.find((o) => o.offer_name === offerName);
    if (!selectedOffer) return;

    const patientAge = parseInt(currentFormData.age, 10);
    const patientGender = currentFormData.gender;

    // Check age eligibility
    const minAge = selectedOffer.offer_min_eligible;
    const maxAge = selectedOffer.offer_max_eligible;
    const ageEligible =
      !minAge || !maxAge || (patientAge >= minAge && patientAge <= maxAge);

    // Check gender eligibility
    const offerGender = selectedOffer.offer_gender;
    const genderEligible =
      offerGender === "All" ||
      offerGender === "Male, Female, Others" ||
      offerGender === patientGender;

    if (ageEligible && genderEligible) {
      // Calculate discount
      const discountType = selectedOffer.discount_type;
      const discountValue = parseFloat(selectedOffer.offer_discount) || 0;
      const regFee = parseFloat(billing.registrationFee) || 0;
      const consFee = parseFloat(billing.consultationFee) || 0;
      const totalFee = regFee + consFee;

      let discountAmount = 0;
      if (discountType === "Percentage") {
        discountAmount = (totalFee * discountValue) / 100;
      } else if (discountType === "Amount") {
        discountAmount = discountValue;
      }

      setBilling((prev) => ({
        ...prev,
        Discount: discountAmount.toFixed(2),
      }));
    } else {
      // Not eligible, clear discount and auto-select a new offer
      setBilling((prev) => ({ ...prev, Discount: "" }));
      setFormData((prev) => ({ ...prev, offerName: "" }));
      // Auto-select a new eligible offer
      autoSelectOffer({ ...currentFormData, offerName: "" });
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => {
      const next = { ...prev, [name]: type === "checkbox" ? checked : value };
      if (name === "dob") {
        next.age = ageFromDob(value);
      } else if (name === "age") {
        const numeric = value === "" ? "" : value.replace(/[^0-9]/g, "");
        next.age = numeric;
        if (numeric !== "") {
          next.dob = dobFromAge(numeric);
        }
      } else if (name === "pin") {
        // Trigger pincode lookup when pin is entered
        const pincode = value.trim();
        if (pincode.length === 6) {
          handlePincodeSearch(pincode);
        }
      }

      // Re-evaluate discount when offer, age, or gender changes
      if (name === "offerName") {
        applyOfferDiscount(value, next);
      } else if ((name === "age" || name === "gender") && !next.offerName) {
        // Auto-select offer if none selected and patient details changed
        autoSelectOffer(next);
      }

      return next;
    });
  };

  const handleBillingChange = (e) => {
    const { name, value } = e.target;
    setBilling((prev) => {
      const updated = { ...prev, [name]: value };
      const regFee = parseFloat(updated.registrationFee) || 0;
      const consFee = parseFloat(updated.consultationFee) || 0;
      const totalFee = regFee + consFee;

      // Recalculate discount if it's percentage-based and offer is selected
      if (
        formData.offerName &&
        (name === "registrationFee" || name === "consultationFee")
      ) {
        const selectedOffer = offers.find(
          (o) => o.offer_name === formData.offerName,
        );
        if (selectedOffer && selectedOffer.discount_type === "Percentage") {
          const discountValue = parseFloat(selectedOffer.offer_discount) || 0;
          const discountAmount = (totalFee * discountValue) / 100;
          updated.Discount = discountAmount.toFixed(2);
        }
      }

      const discount = parseFloat(updated.Discount) || 0;
      const total = totalFee - discount;

      updated.totalAmount = total;
      if (updated.paymentMethod === "Cash") {
        const amountPaid = parseFloat(updated.amountPaid) || 0;
        updated.returnAmount = amountPaid - total;
      }
      return updated;
    });
  };

  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setProfileImage(e.target.files[0]);
    }
  };

  const handleUhidSearch = async () => {
    const uhid = formData.uhid?.trim();
    if (!uhid) return;

    try {
      const res = await fetch(`${API_BASE}/patients/uhid/${uhid}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) {
        if (res.status === 404) {
          Swal.fire("Info", "❌ No patient found for this UHID.", "info");
          setUhidExists(false);
        } else {
          Swal.fire("Error", "⚠️ Error fetching patient data.", "error");
        }
        return;
      }

      const data = await res.json();
      setFormData((prev) => ({
        ...prev,
        fullName: data.name || "",
        gender: data.gender || "",
        dob: data.dob || "",
        age: data.age || "",
        bloodGroup: data.blood_group || "",
        mobile: data.phone_number || "",
        email: data.email || "",
        address: data.address || "",
        city: data.city || "",
        state: data.state || "",
        pin: data.pincode || "",
        aadhar: data.aadhar || "",
        emiratesId: data.emiratesId || "",
        reference: data.reference_doctor || "",
      }));

      setUhidExists(true);

      setUhidExists(true);

      Swal.fire(
        "Success",
        "✅ Patient details loaded successfully!",
        "success",
      );
    } catch (error) {
      console.error("UHID search failed:", error);
      Swal.fire("Error", "❌ Failed to fetch patient details.", "error");
    }
  };

  const handlePhoneSearch = async () => {
    const phone = formData.phoneSearch?.trim();
    if (!phone) return;

    try {
      const res = await fetch(`${API_BASE}/patients/phone/${phone}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        if (res.status === 404) {
          Swal.fire(
            "Info",
            "❌ No patient found for this phone number.",
            "info",
          );
          setPhoneResults([]);
        } else {
          Swal.fire("Error", "⚠️ Error fetching patient data.", "error");
        }
        return;
      }

      const data = await res.json();

      // 🔹 Normalize response to array
      const patients = Array.isArray(data) ? data : [data];

      // 🔹 Always show dropdown with results
      setPhoneResults(patients);
    } catch (error) {
      console.error("Phone search failed:", error);
      Swal.fire("Error", "❌ Failed to fetch patient details.", "error");
    }
  };

  const autofillPatient = (data) => {
    setFormData((prev) => ({
      ...prev,
      fullName: data.name || "",
      gender: data.gender || "",
      dob: data.dob || "",
      age: data.age || "",
      bloodGroup: data.blood_group || "",
      mobile: data.phone_number || "",
      email: data.email || "",
      address: data.address || "",
      city: data.city || "",
      state: data.state || "",
      pin: data.pincode || "",
      aadhar: data.aadhar || "",
      emiratesId: data.emiratesId || "",
      reference: data.reference_doctor || "",
    }));

    setUhidExists(true);

    // Calculate registration fee for the selected patient
    calculateRegistrationFee(data.id);
  };

  const companyId =
    userRole === "super_admin"
      ? Number(formData.company_id) // from dropdown
      : Number(userCompanyId); // from token/localStorage

  const getConsultationFeeByDoctor = (doctorId) => {
    if (!doctorId || !Array.isArray(doctors)) return 0;

    const doc = doctors.find((d) => String(d.id) === String(doctorId));
    return Number(doc?.consultation_fee ?? doc?.consultationFee ?? 0);
  };

  useEffect(() => {
    if (!formData.doctorId) return;

    // Optional: do not override if already consulted
    if (billing.paymentStatus === "Consulted") return;

    const fee = getConsultationFeeByDoctor(formData.doctorId);

    setBilling((prev) => {
      const regFee = Number(prev.registrationFee) || 0;
      const discount = Number(prev.Discount) || 0;
      const total = regFee + fee - discount;

      return {
        ...prev,
        consultationFee: fee,
        totalAmount: total,
      };
    });
  }, [formData.doctorId, doctors]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validateForm();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      if (Object.keys(validationErrors).length > 0) {
        Swal.fire(
          "Error",
          "Please fix validation errors before submitting.",
          "error",
        );
        return;
      }
      return;
    }

    // Check if token exists
    if (!token) {
      alert("❌ You must be logged in to create an appointment.");
      navigate("/login");
      return;
    }

    // ✅ FIX: Properly determine company_id based on user role
    const finalCompanyId =
      userRole === "super_admin"
        ? parseInt(formData.company_id) // Use selected company for super_admin
        : parseInt(userCompanyId); // Use logged-in user's company for others

    // ✅ FIX: Get company name properly
    const finalCompanyName =
      userRole === "super_admin"
        ? companies.find((c) => c.id === finalCompanyId)?.name || ""
        : userCompanyName;

    console.log("Submitting with company_id:", finalCompanyId); // Debug log

    let existingPatientId = null;
    const isEdit = !!appointment?.id;

    // For new appointments, check if patient already exists
    if (!isEdit) {
      try {
        // Check by phone number first
        if (formData.mobile) {
          const phoneRes = await fetch(
            `${API_BASE}/patients/phone/${formData.mobile}`,
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          );

          if (phoneRes.ok) {
            const phonePatients = await phoneRes.json();
            const patientsArray = Array.isArray(phonePatients)
              ? phonePatients
              : [phonePatients];

            // Find patient with matching name
            const matchingPatient = patientsArray.find(
              (p) => p.name?.toLowerCase() === formData.fullName?.toLowerCase(),
            );

            if (matchingPatient) {
              // If Aadhar is provided, also check it matches
              if (
                formData.aadhar &&
                matchingPatient.aadhar !== formData.aadhar
              ) {
                // Aadhar doesn't match, don't use this patient
              } else {
                existingPatientId = matchingPatient.id;
              }
            }
          }
        }
      } catch (error) {
        console.error("Error checking existing patient:", error);
        // Continue with creating new patient if check fails
      }
    }

    const patientPayload = {
      patient_type: formData.patientType,
      fullName: formData.fullName,
      gender: formData.gender,
      dob: formData.dob,
      age: parseInt(formData.age) || 0,
      bloodGroup: formData.bloodGroup,
      mobile: formData.mobile,
      alternateNumber: formData.alternateNumber,
      email: formData.email?.trim() || null,
      address: formData.address,
      city: formData.city,
      state: formData.state,
      pin: formData.pin || null,
      aadhar: formData.aadhar,
      emiratesId: formData.emiratesId,
      reference: formData.reference,
      valid: formData.valid,
      billingType: billing.paymentMethod || formData.billingType,
      registrationDate: formData.registrationDate,
      visitDate: formData.visitDate,
      doctor_id: formData.doctorId ? parseInt(formData.doctorId) : null,
      patient_id: existingPatientId, // Use existing patient ID if found
      tokenNo: formData.tokenNo,
      registrationFee: parseInt(billing.registrationFee) || 0,
      consultationFee: parseInt(billing.consultationFee) || 0,
      Discount: parseInt(billing.Discount) || 0,
      totalAmount: parseInt(billing.totalAmount) || 0,
      paymentStatus: billing.paymentStatus,
      paymentMethod: billing.paymentMethod,
      amountPaid: parseInt(billing.amountPaid) || 0,
      returnAmount: billing.returnAmount,
      transactionId: billing.transactionId,
      transactionDate: billing.transactionDate?.trim() || null,
      company_id: finalCompanyId, // ✅ Use the properly determined company_id
      company_name: finalCompanyName, // ✅ Use the properly determined company_name
      offerName: formData.offerName || null,
      intime: formData.intime,
    };

    console.log("Full payload:", patientPayload); // Debug log

    try {
      let response;
      const isEdit = !!appointment?.id;

      if (isEdit) {
        response = await fetch(`${API_BASE}/appointments/${appointment.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(patientPayload),
        });
      } else {
        response = await fetch(`${API_BASE}/appointments/`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(patientPayload),
        });
      }

      if (!response.ok) {
        const errorData = await response.json();
        console.error("Server error:", errorData);

        // Better error display
        if (errorData.detail && Array.isArray(errorData.detail)) {
          const errorMessages = errorData.detail
            .map((err) => `${err.loc?.join(" > ") || "Field"}: ${err.msg}`)
            .join("\n");
          throw new Error(errorMessages);
        }

        throw new Error(errorData.detail || `Failed: ${response.status}`);
      }

      const updatedAppointment = await response.json();
      const patientMessage = existingPatientId
        ? "using existing patient"
        : "with new patient";
      // alert(`✅ Appointment ${isEdit ? "updated" : "created"} successfully ${!isEdit ? patientMessage : ""}!`);

      // Removed automatic "On Lounge" status setting.
      // Status will be set explicitly by "Ready to Visit" button.

      setSavedAppointmentId(updatedAppointment.id);
      setSuccess(true);
      setShowPopup(true);
      // navigate("/appointment");
    } catch (error) {
      console.error("Submit error:", error);
      alert("❌ Failed to submit form:\n" + String(error.message || error));
    }
  };

  // Fetch doctors if not provided by parent
  useEffect(() => {
    setDoctors(parentDoctors ?? []);
    setDoctorsLoading(!!parentDoctorsLoading);
    setDoctorsError(parentDoctorsError ?? null);
  }, [parentDoctors, parentDoctorsLoading, parentDoctorsError]);

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      doctorId: "",
    }));
  }, [selectedCompanyId]);

  useEffect(() => {
    // ⛔ No company selected → do not fetch
    if (!selectedCompanyId) {
      setDoctors([]);
      return;
    }

    let mounted = true;

    const loadDoctors = async () => {
      setDoctorsLoading(true);
      try {
        const res = await fetch(
          `${API_BASE}/doctors/?company_id=${selectedCompanyId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (!res.ok) {
          throw new Error(`Failed to load doctors: ${res.status}`);
        }

        const data = await res.json();

        if (mounted) {
          const activeDoctors = (Array.isArray(data) ? data : []).filter(
            (d) => d.is_active === true || d.is_active === 1,
          );
          setDoctors(activeDoctors);
        }
      } catch (err) {
        console.error("Doctor fetch error:", err);
        if (mounted) setDoctors([]);
      } finally {
        if (mounted) setDoctorsLoading(false);
      }
    };

    loadDoctors();

    return () => {
      mounted = false;
    };
  }, [selectedCompanyId, API_BASE, token]);

  useEffect(() => {
    if (userRole === "super_admin") {
      let mounted = true;
      const loadCompanies = async () => {
        try {
          const res = await fetch(`${API_BASE}/companies/`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (!res.ok)
            throw new Error(`Failed to fetch companies: ${res.status}`);
          const data = await res.json();
          if (mounted) {
            // Filter for active companies only
            const activeCompanies = (data || []).filter(
              (c) => c.status === "ACTIVE",
            );
            setCompanies(activeCompanies);
          }
        } catch (err) {
          console.error("Error fetching companies:", err);
        }
      };
      loadCompanies();
      return () => (mounted = false);
    }
  }, [userRole, token]);

  // Fetch offers
  const [offers, setOffers] = useState([]);
  const [offersLoading, setOffersLoading] = useState(false);
  const [offersError, setOffersError] = useState(null);

  useEffect(() => {
    if (formData.doctorId && formData.visitDate) {
      fetchToken(formData.doctorId, formData.visitDate);
    }
  }, [formData.doctorId, formData.visitDate]);

  useEffect(() => {
    let mounted = true;

    const loadOffers = async () => {
      setOffersLoading(true);
      try {
        // ✅ Use parentOffers ONLY if it has data
        if (Array.isArray(parentOffers) && parentOffers.length > 0) {
          setOffers(parentOffers);
          return;
        }

        const res = await fetch(`${API_BASE}/offers/`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) throw new Error(`Failed to load offers: ${res.status}`);

        const data = await res.json();

        // ✅ Filter Appointment offers
        const appointmentOffers = (data || []).filter((offer) => {
          const eligible = offer.offer_eligibile_items;
          return (
            eligible === "All" ||
            (Array.isArray(eligible)
              ? eligible.includes("Appointment")
              : eligible === "Appointment")
          );
        });

        if (mounted) setOffers(appointmentOffers);
      } catch (err) {
        console.error("Offer fetch error:", err);
        if (mounted) setOffers([]);
      } finally {
        if (mounted) setOffersLoading(false);
      }
    };

    loadOffers();
    return () => (mounted = false);
  }, [parentOffers, token, API_BASE]);

  useEffect(() => {
    // Apply discount when offers are loaded and offer is selected
    if (offers.length > 0 && formData.offerName) {
      applyOfferDiscount(formData.offerName, formData);
    } else if (
      offers.length > 0 &&
      !formData.offerName &&
      formData.age &&
      formData.gender
    ) {
      // Auto-select offer if none selected and patient details are available
      autoSelectOffer(formData);
    }
  }, [offers, formData.offerName, formData.age, formData.gender]);

  // Recalculate registration fee when visit date changes
  useEffect(() => {
    if (selectedPatientId && formData.visitDate) {
      calculateRegistrationFee(selectedPatientId);
    }
  }, [formData.visitDate, selectedPatientId]);

  return (
    <>
      <form
        onSubmit={handleSubmit}
        className="p-8 w-full mx-auto mt-6 space-y-8"
      >
        {/* Section 1: Registration Details */}
        <div className="bg-[#F7DACD] p-6 rounded-xl shadow-sm">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-6 border-b pb-2">
            Registration Details
          </h2>

          {/* All fields in adaptive grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            <TextInput
              label="Registration Date"
              name="registrationDate"
              type="date"
              value={formData.registrationDate}
              readOnly
              bgColor="#f3f4f6"
            />

            <TextInput
              label="Visit Date"
              name="visitDate"
              type="date"
              value={formData.visitDate}
              onChange={handleChange}
              min={today}
              readOnly={mode === "view"}
              bgColor="white"
            />

            {/* Company */}
            {userRole === "super_admin" ? (
              <SelectInput
                label="Company*"
                name="company_id"
                value={formData.company_id}
                onChange={handleChange}
                disabled={mode === "view"}
                options={companies.map((c) => ({
                  label: c.name,
                  value: c.id,
                }))}
                error={errors.company_id}
                bgColor="white"
              />
            ) : (
              <TextInput
                label="Company*"
                value={userCompanyName || `Company ID: ${userCompanyId}`}
                error={errors.company_id}
                readOnly
                bgColor="#f3f4f6"
              />
            )}

            {/* Doctor */}
            {mode === "view" ? (
              <TextInput
                label="Doctor*"
                value={
                  doctors.find(
                    (d) => String(d.id) === String(formData.doctorId),
                  )?.user?.name ||
                  doctors.find(
                    (d) => String(d.id) === String(formData.doctorId),
                  )?.name ||
                  appointment?.doctor?.user?.name ||
                  appointment?.doctor?.name ||
                  "Loading..."
                }
                readOnly
                bgColor="#f3f4f6"
                error={errors.doctorId}
              />
            ) : !selectedCompanyId ? (
              <TextInput
                label="Doctor*"
                value="Select company for doctors"
                readOnly
                bgColor="#f3f4f6"
              />
            ) : doctorsLoading ? (
              <TextInput label="Doctor*" value="Loading doctors..." readOnly />
            ) : (
              <SelectInput
                label="Doctor*"
                name="doctorId"
                value={formData.doctorId}
                onChange={handleChange}
                disabled={readOnlyDoctor}
                options={
                  doctors.length === 0
                    ? [{ label: "-- No doctors found --", value: "" }]
                    : doctors.map((d) => ({
                        label: d.user?.name ?? d.name ?? `Doctor ${d.id}`,
                        value: d.id,
                      }))
                }
                error={errors.doctorId}
                bgColor="white"
              />
            )}

            {/* UHID + Search - hidden in view/edit */}
            {mode !== "view" && mode !== "edit" && (
              <div className="flex flex-col">
                <label className="block text-sm font-semibold text-gray-700 mb-1.5 ml-1">
                  UHID No:
                </label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      name="uhid"
                      value={formData.uhid || ""}
                      onChange={handleChange}
                      onBlur={handleUhidSearch}
                      placeholder="Enter UHID and press Tab"
                      className="w-full p-3 border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-[#7E4363] focus:border-[#7E4363] outline-none text-sm bg-white transition-all placeholder:text-gray-400"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleUhidSearch}
                    className="bg-[#7E4363] hover:bg-[#6a3553] text-white px-6 py-3 rounded-xl transition shadow-md font-semibold active:scale-95"
                  >
                    Search
                  </button>
                </div>
              </div>
            )}

            {/* Phone No search - hidden in view/edit */}
            {mode !== "view" && mode !== "edit" && (
              <div className="flex flex-col">
                <label className="block text-sm font-semibold text-gray-700 mb-1.5 ml-1">
                  Phone No:
                </label>
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 w-full">
                    <div className="relative flex-1">
                      <input
                        type="text"
                        name="phoneSearch"
                        value={formData.phoneSearch || ""}
                        onChange={handleChange}
                        onBlur={handlePhoneSearch}
                        placeholder="Enter Phone No and press Tab"
                        className="w-full p-3 border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-[#7E4363] focus:border-[#7E4363] outline-none text-sm bg-white transition-all placeholder:text-gray-400"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handlePhoneSearch}
                      className="bg-[#7E4363] hover:bg-[#6a3553] text-white px-6 py-3 rounded-xl transition shadow-md font-semibold active:scale-95 text-sm"
                    >
                      Search
                    </button>
                  </div>

                  {phoneResults.length > 0 && (
                    <select
                      value={selectedPatientId}
                      onChange={(e) => {
                        const patientId = e.target.value;
                        setSelectedPatientId(patientId);
                        const selected = phoneResults.find(
                          (p) => String(p.id) === patientId,
                        );
                        if (selected) {
                          autofillPatient(selected);
                          setPhoneResults([]);
                          setSelectedPatientId("");
                        }
                      }}
                      className="w-full p-2.5 border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-[#7E4363] outline-none text-sm bg-[#fff8f5]"
                    >
                      <option value="">Select Patient from Results</option>
                      {phoneResults.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} — {p.age} yrs — {p.gender}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Section 2: Patient Registration */}
        <div className="bg-[#EFB79D82] p-4 sm:p-6 md:p-8 rounded-xl shadow-sm w-full">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-6 pb-2 border-b">
            Patient Registration
          </h2>

          {/* ================== Patient Information Section ================== */}
          <div className="w-full space-y-8">
            {/* 🔹 Personal Information */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 w-full">
              <SelectInput
                label="Patient Type*"
                name="patientType"
                value={formData.patientType}
                onChange={handleChange}
                options={(() => {
                  const base = ["General", "Camp", "License"];
                  // if (offersLoading) return base;
                  // if (offersError) return base;
                  // const offerNames = (offers || [])
                  //   .map((o) => o.offer_name)
                  //   .filter(Boolean);
                  return [...base];
                })()}
                disabled={mode === "view"}
                bgColor="white"
                error={errors.patientType}
              />

              <TextInput
                label="Full Name*"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                readOnly={mode === "view"}
                bgColor="white"
                error={errors.fullName}
              />

              <SelectInput
                label="Gender*"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                options={["Male", "Female", "Others", "PreferNotToSay"]}
                disabled={mode === "view"}
                bgColor="white"
                error={errors.gender}
              />

              <TextInput
                label="Token Number"
                name="tokenNo"
                value={formData.tokenNo || tokenNumber}
                readOnly
                bgColor="#f3f4f6"
              />

              <TextInput
                label="Age*"
                name="age"
                value={formData.age}
                onChange={handleChange}
                readOnly={mode === "view"}
                bgColor="white"
                error={errors.age}
              />

              <TextInput
                type="date"
                label="Date of Birth"
                name="dob"
                value={formData.dob}
                onChange={handleChange}
                readOnly={mode === "view"}
                bgColor="white"
              />

              <TextInput
                label="Address*"
                name="address"
                value={formData.address}
                onChange={handleChange}
                readOnly={mode === "view"}
                error={errors.address}
              />

              <TextInput
                label="Mobile Number*"
                name="mobile"
                value={formData.mobile}
                onChange={handleChange}
                readOnly={mode === "view"}
                error={errors.mobile}
              />
            </div>

            {/* 🔹 Address and Contact */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 w-full">
              <TextInput
                label="Pin Code"
                name="pin"
                value={formData.pin}
                onChange={handleChange}
                readOnly={mode === "view"}
                maxLength={6}
                error={errors.pin}
              />
              {pincodeLoading && (
                <div className="absolute right-3 top-9 text-blue-600 text-sm">
                  Loading...
                </div>
              )}

              <TextInput
                label="City"
                name="city"
                value={formData.city}
                onChange={handleChange}
                readOnly={mode === "view" || pincodeLoading}
              />

              <TextInput
                label="State"
                name="state"
                value={formData.state}
                onChange={handleChange}
                readOnly={mode === "view" || pincodeLoading}
              />

              <TextInput
                label="Alternate Number"
                name="alternateNumber"
                value={formData.alternateNumber}
                onChange={handleChange}
                readOnly={mode === "view"}
                error={errors.alternateNumber}
              />

              <TextInput
                label="Reference"
                name="reference"
                value={formData.reference}
                onChange={handleChange}
                readOnly={mode === "view"}
              />

              <TextInput
                label="Email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                readOnly={mode === "view"}
                error={errors.email}
              />
            </div>

            {/* 🔹 Aadhar + Validity */}
            <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-4 gap-6 w-full">
              <TextInput
                label="Blood Group"
                name="bloodGroup"
                value={formData.bloodGroup}
                onChange={handleChange}
                readOnly={mode === "view"}
              />
              <TextInput
                label="Aadhar No"
                name="aadhar"
                value={formData.aadhar}
                onChange={handleChange}
                readOnly={mode === "view"}
                error={errors.aadhar}
              />

              <TextInput
                label="Emirates ID"
                name="emiratesId"
                value={formData.emiratesId}
                onChange={handleChange}
                readOnly={mode === "view"}
                error={errors.emiratesId}
              />

              <SelectInput
                label="Offers"
                name="offerName"
                value={formData.offerName}
                onChange={handleChange}
                options={(offers || [])
                  .map((o) => o.offer_name)
                  .filter(Boolean)}
                disabled={mode === "view"}
                bgColor="white"
              />
            </div>

            {/* ================== Separate Billing Section ================== */}
            <div className="bg-white mt-10 rounded-xl p-8 shadow-sm w-full">
              <h3 className="text-2xl font-bold text-gray-800 mb-6 pb-2 border-b">
                Billing Details
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {[
                  "registrationFee",
                  "consultationFee",
                  "Discount",
                  "totalAmount",
                ].map((field) => (
                  <TextInput
                    key={field}
                    label={field.replace(/([A-Z])/g, " $1").trim()}
                    name={field}
                    type="number"
                    value={billing[field]}
                    onChange={handleBillingChange}
                    readOnly={
                      mode === "view" ||
                      field === "totalAmount" ||
                      (field === "registrationFee" &&
                        billing.registrationFee === "0")
                    }
                    bgColor="#F7DACD"
                  />
                ))}

                <SelectInput
                  label="Payment Method"
                  name="paymentMethod"
                  value={billing.paymentMethod}
                  onChange={handleBillingChange}
                  options={[
                    "Cash",
                    "Credit Card",
                    "Debit Card",
                    "UPI",
                    "Net Banking",
                  ]}
                  disabled={mode === "view"}
                />
              </div>

              {/* 🔹 Conditional Payment Fields */}
              {billing.paymentMethod === "Cash" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mt-6">
                  <TextInput
                    label="Amount Paid"
                    name="amountPaid"
                    type="number"
                    value={billing.amountPaid || ""}
                    onChange={handleBillingChange}
                    readOnly={mode === "view"}
                    bgColor="#F7DACD"
                  />
                  <TextInput
                    label="Return Amount"
                    name="returnAmount"
                    type="number"
                    value={billing.returnAmount || ""}
                    onChange={handleBillingChange}
                    readOnly={mode === "view"}
                    bgColor="#F7DACD"
                  />
                  <TextInput
                    label="Transaction Date"
                    name="transactionDate"
                    type="date"
                    value={billing.transactionDate || ""}
                    onChange={handleBillingChange}
                    min={today}
                    readOnly={mode === "view"}
                    bgColor="#F7DACD"
                  />
                </div>
              )}

              {billing.paymentMethod && billing.paymentMethod !== "Cash" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mt-6">
                  <TextInput
                    label="Transaction ID"
                    name="transactionId"
                    value={billing.transactionId || ""}
                    onChange={handleBillingChange}
                    readOnly={mode === "view"}
                    bgColor="#F7DACD"
                  />
                  <TextInput
                    label="Transaction Date"
                    name="transactionDate"
                    type="date"
                    value={billing.transactionDate || ""}
                    onChange={handleBillingChange}
                    readOnly={mode === "view"}
                    bgColor="#F7DACD"
                  />
                </div>
              )}
            </div>
            {/* ================== Status Tracker (reusable) ================== */}
            {appointment?.id && (
              <div className="mt-8">
                <StatusTracker appointmentId={appointment.id} />
              </div>
            )}

            {/* 🔹 Buttons */}
            <div className="flex justify-end gap-3 mt-8">
              {mode === "view" ? (
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="bg-gray-500 hover:bg-gray-600 text-white px-8 py-2.5 rounded-xl font-semibold transition-all shadow-md active:scale-95"
                >
                  Back
                </button>
              ) : mode === "edit" ? (
                <>
                  <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="bg-red-500 hover:bg-red-600 text-white px-8 py-2.5 rounded-xl font-semibold transition-all shadow-md active:scale-95"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-green-600 hover:bg-green-700 text-white px-8 py-2.5 rounded-xl font-semibold transition-all shadow-md active:scale-95"
                  >
                    Update Appointment
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="submit"
                    className="bg-green-600 hover:bg-green-700 text-white px-8 py-2.5 rounded-xl font-semibold transition-all shadow-md active:scale-95"
                  >
                    Save Appointment
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="bg-gray-500 hover:bg-gray-600 text-white px-8 py-2.5 rounded-xl font-semibold transition-all shadow-md active:scale-95"
                  >
                    Cancel
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </form>

      {showPopup && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-300">
          <div className="bg-white p-8 rounded-2xl shadow-2xl max-w-md w-full mx-4 transform animate-in slide-in-from-bottom-4 duration-300">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 text-green-600 text-3xl">
              ✓
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2 text-center">
              Appointment Saved!
            </h3>
            <p className="text-gray-600 mb-8 text-center font-medium">
              What would you like to do next?
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={handleBookAnother}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg active:scale-95"
              >
                Book Another
              </button>
              <button
                onClick={handleReadyToVisit}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg active:scale-95"
              >
                Ready to Visit
              </button>
              <button
                onClick={handlePrint}
                className="bg-indigo-500 hover:bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg active:scale-95 sm:col-span-2"
              >
                Print Slip
              </button>
            </div>
          </div>
        </div>
      )}

      {showPrintForm && (
        <PrintForm
          doctorName={
            doctors.find((d) => String(d.id) === String(formData.doctorId))
              ?.user?.name ||
            doctors.find((d) => String(d.id) === String(formData.doctorId))
              ?.name ||
            "N/A"
          }
          tokenNo={formData.tokenNo}
          appointmentDate={formData.visitDate}
          patientName={formData.fullName}
          userName={
            localStorage.getItem("user_name") ||
            localStorage.getItem("name") ||
            "Current User"
          }
          onClose={() => setShowPrintForm(false)}
        />
      )}
    </>
  );
}

// Reusable Components
function TextInput({
  label,
  name,
  value,
  onChange,
  type = "text",
  bgColor,
  readOnly,
  error,
  maxLength,
  ...rest
}) {
  return (
    <div className="flex flex-col group">
      <label className="block text-sm font-semibold text-gray-700 mb-1.5 ml-1 transition-colors group-focus-within:text-[#7E4363]">
        {label}
      </label>
      <div className="relative">
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          readOnly={readOnly}
          maxLength={maxLength}
          {...rest}
          className={`w-full p-3 border rounded-xl shadow-sm outline-none text-sm transition-all duration-200 ${
            error
              ? "border-red-500 focus:ring-2 focus:ring-red-200"
              : "border-gray-300 focus:ring-2 focus:ring-[#7E4363] focus:border-[#7E4363]"
          } ${bgColor ? "" : "bg-white"} ${
            readOnly
              ? "bg-gray-100 cursor-not-allowed text-gray-600"
              : "hover:border-gray-400"
          }`}
          style={bgColor ? { backgroundColor: bgColor } : {}}
        />
        {error && (
          <div className="flex items-center gap-1 mt-1.5 ml-1 text-red-500">
            <span className="text-[10px]">⚠️</span>
            <p className="text-xs font-medium">{error}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function SelectInput({
  label,
  name,
  value,
  onChange,
  options,
  bgColor,
  disabled,
  error,
}) {
  return (
    <div className="flex flex-col group">
      <label className="block text-sm font-semibold text-gray-700 mb-1.5 ml-1 transition-colors group-focus-within:text-[#7E4363]">
        {label}
      </label>
      <div className="relative">
        <select
          name={name}
          value={value}
          onChange={onChange}
          disabled={disabled}
          className={`w-full p-3 border rounded-xl shadow-sm outline-none text-sm transition-all duration-200 appearance-none bg-no-repeat bg-[right_1rem_center] ${
            error
              ? "border-red-500 focus:ring-2 focus:ring-red-200"
              : "border-gray-300 focus:ring-2 focus:ring-[#7E4363] focus:border-[#7E4363]"
          } ${bgColor ? "" : "bg-[#fff8f5]"} ${
            disabled
              ? "bg-gray-100 cursor-not-allowed text-gray-600"
              : "hover:border-gray-400 cursor-pointer"
          }`}
          style={{
            ...(bgColor ? { backgroundColor: bgColor } : {}),
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
            backgroundSize: "1.25rem",
          }}
        >
          <option value="">Select</option>
          {options.map((opt) => {
            const labelValue = typeof opt === "string" ? opt : opt.label;
            const actualValue = typeof opt === "string" ? opt : opt.value;
            return (
              <option key={actualValue} value={actualValue}>
                {labelValue}
              </option>
            );
          })}
        </select>
        {error && (
          <div className="flex items-center gap-1 mt-1.5 ml-1 text-red-500">
            <span className="text-[10px]">⚠️</span>
            <p className="text-xs font-medium">{error}</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Print Form Component
function PrintForm({
  doctorName,
  tokenNo,
  appointmentDate,
  patientName,
  userName,
  onClose,
}) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full">
        {/* Print Styles */}
        <style>{`
          @media print {
            body * {
              visibility: hidden;
            }
            .print-container,
            .print-container * {
              visibility: visible;
            }
            .print-container {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
            }
            .no-print {
              display: none !important;
            }
          }
        `}</style>

        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b bg-gradient-to-r from-green-600 to-green-700">
          <h2 className="text-2xl font-bold text-white">
            Appointment Confirmation
          </h2>
          <button onClick={onClose} className="text-white text-2xl no-print">
            ✕
          </button>
        </div>

        {/* Print Content */}
        <div className="print-container p-6 text-gray-800 text-sm">
          {/* Header */}
          <div className="text-center border-b pb-3 mb-4">
            <h1 className="text-xl font-bold uppercase tracking-wide">
              OP TOKEN SLIP
            </h1>
          </div>

          {/* Patient & Appointment Info */}
          <div className="grid  gap-y-3 gap-x-6 border-b pb-4 mb-4">
            <div>
              <p className="text-xs text-gray-500 uppercase">
                Appointment Date
              </p>
              <p className="font-semibold">{appointmentDate || "N/A"}</p>
            </div>
            <div>
              <h1 className="font-semibold">Dr.{doctorName}</h1>
            </div>
            <div>
              <p className="text-lg font-bold text-blue-700">
                {tokenNo || "N/A"}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold ">
                Patient Name : {patientName}
              </p>
              <p className=""></p>
            </div>
          </div>
          {/* Processing Info */}
          <div className="grid gap-6 border-b pb-4 mb-4">
            <div>
              <p className="text-xs text-gray-500 uppercase">Processed By</p>
              <p className="font-semibold">{userName}</p>
            </div>

            <div>
              <p className="text-xs text-gray-500 uppercase">Issued On</p>
              <p className="font-semibold">{new Date().toLocaleDateString()}</p>
            </div>
          </div>

          {/* Instructions */}
          <div className="text-center text-xs text-gray-600 space-y-1">
            <p className="font-semibold">
              Kindly arrive at least 10 minutes prior to your consultation.
            </p>
            <p>This slip is mandatory for OP verification.</p>
          </div>

          {/* Footer */}
          <div className="mt-4 pt-2 border-t text-center text-[10px] text-gray-500">
            <p>Thank you for choosing our healthcare services.</p>
            <p>For assistance, please contact the reception desk.</p>
          </div>
        </div>

        {/* Footer with Buttons */}
        <div className="flex gap-4 justify-center p-6 bg-gray-50 border-t no-print">
          <button
            onClick={handlePrint}
            className="bg-blue-600 text-white px-8 py-2 rounded-lg font-medium hover:bg-blue-700 transition"
          >
            🖨️ Print
          </button>
          <button
            onClick={onClose}
            className="bg-gray-400 text-white px-8 py-2 rounded-lg font-medium hover:bg-gray-500 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
