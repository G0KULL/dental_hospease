// frontend/src/opticalpage/NewOrder.jsx
import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";

/**
 * Defensive NewOrder.jsx
 * - safeFetchJson: checks content-type and returns JSON or surfaces response text for debugging.
 * - Uses VITE_API_BASE for API requests
 *
 * Make sure to set VITE_API_BASE in your .env if your backend is at a different host:
 * VITE_API_BASE=http://localhost:8000
 */

const API_BASE = import.meta.env.VITE_API_BASE;

const emptyLens = { sph: "", cyl: "", axis: "", va: "" };

async function safeFetchJson(url, opts = {}) {
  const res = await fetch(url, opts);
  const text = await res.text(); // always read text so we can show helpful errors
  const contentType = (res.headers.get("content-type") || "").toLowerCase();

  if (!res.ok) {
    const msg = `HTTP ${res.status} ${res.statusText} — Response content-type: ${contentType}\n\n${text}`;
    const err = new Error(msg);
    err.status = res.status;
    err.responseText = text;
    err.contentType = contentType;
    throw err;
  }

  if (contentType.includes("application/json")) {
    try {
      return JSON.parse(text);
    } catch (parseErr) {
      const err = new Error("Invalid JSON response from server");
      err.responseText = text;
      throw err;
    }
  }

  const err = new Error("Expected JSON but got non-JSON response from server");
  err.responseText = text;
  err.contentType = contentType;
  throw err;
}

function parsePogToLens(pog = {}) {
  // pog may use keys like od_Distant_sph, od_Near_sph, os_Distant_sph, os_Near_sph
  // fallback to other keys if present (ref_* or ar_*). This function returns
  // rightDist, rightNear, leftDist, leftNear objects each with {sph,cyl,axis,va}
  const pick = (...keys) => {
    for (const k of keys) {
      if (pog[k] !== undefined && pog[k] !== null) return pog[k];
    }
    return "";
  };

  const rightDist = {
    sph: pick("od_Distant_sph", "ref_od_dist_sph", "ar_od_sph"),
    cyl: pick("od_Distant_cyl", "ref_od_dist_cyl", "ar_od_cyl"),
    axis: pick("od_Distant_axis", "ref_od_dist_axis", "ar_od_axis"),
    va:
      pick("od_Distant_pg", "va_od_distant", "va_od_distant") ||
      pick("va_od_distant"),
  };
  const rightNear = {
    sph: pick("od_Near_sph", "ref_od_near_sph"),
    cyl: pick("od_Near_cyl", "ref_od_near_cyl"),
    axis: pick("od_Near_axis", "ref_od_near_axis"),
    va: pick("od_Near_pg", "va_od_near"),
  };
  const leftDist = {
    sph: pick("os_Distant_sph", "ref_os_dist_sph", "ar_os_sph"),
    cyl: pick("os_Distant_cyl", "ref_os_dist_cyl", "ar_os_cyl"),
    axis: pick("os_Distant_axis", "ref_os_dist_axis", "ar_os_axis"),
    va: pick("os_Distant_pg", "va_os_distant"),
  };
  const leftNear = {
    sph: pick("os_Near_sph", "ref_os_near_sph"),
    cyl: pick("os_Near_cyl", "ref_os_near_cyl"),
    axis: pick("os_Near_axis", "ref_os_near_axis"),
    va: pick("os_Near_pg", "va_os_near"),
  };

  // ensure strings
  return {
    rightDist: { ...emptyLens, ...rightDist },
    rightNear: { ...emptyLens, ...rightNear },
    leftDist: { ...emptyLens, ...leftDist },
    leftNear: { ...emptyLens, ...leftNear },
  };
}

export default function NewOrder() {
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentInfo, setPaymentInfo] = useState({
    method: "",
    amount: "",
    transactionId: "",
  });
  const [selectedPayment, setSelectedPayment] = useState("");
  const [formData, setFormData] = useState({
    uhid: "",
    name: "",
    ageGender: "",
    barcode: "",
    product: "",
    amount: "",
    price: "",
    advance: "",
    discount: "",
    balance: "",
    paymentMethod: "",
    cashDate: "",
    cashDeliveryDate: "",
    cashTransactionAmount: "",
    cashReturnAmount: "",
    txnDate: "",
    txnId: "",
    rightDist: { ...emptyLens },
    rightNear: { ...emptyLens },
    leftDist: { ...emptyLens },
    leftNear: { ...emptyLens },
    consultation_id: null,
    patient_id: null,
    doctor_id: null,
    notes: "",
    intime: new Date().toISOString(),
  });

  const [extraOptions, setExtraOptions] = useState({
    Glass: false,
    Polycarbonate: false,
    "CR 39": false,
    Unifocal: false,
    "D'Bifocal": false,
    Kryptok: false,
    Progressive: false,
    "Office Lens": false,
    Tint: false,
    Photochromic: false,
    ARC: false,
    Polarised: false,
  });

  const [ordersList, setOrdersList] = useState([]);
  const [products, setProducts] = useState([]); // <-- new: product names array from /optical_orders/products
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(""); // shown in UI

  /** 📄 PAGINATION LOGIC */
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const lensValue = (stateKey, field) =>
    (formData[stateKey] && formData[stateKey][field]) ?? "";

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setErrorMsg("");

    (async () => {
      try {
        const data = await safeFetchJson(
          `${API_BASE}/optical_orders/consultations`,
        );
        if (mounted) setOrdersList(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("fetch consultations error:", err);
        const snippet =
          (err.responseText && String(err.responseText).slice(0, 1000)) ||
          err.message;
        Swal.fire(
          "Error",
          `Failed to load consultations:\n${snippet}`,
          "error",
        );
        setOrdersList([]);
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    // fetch products for dropdown (non-blocking)
    (async () => {
      try {
        const data = await safeFetchJson(`${API_BASE}/optical_orders/products`);
        // expect: array of { id?, name, price? } or simple strings
        if (mounted) {
          if (Array.isArray(data)) {
            // normalize into strings
            const normalized = data.map((d) =>
              typeof d === "string" ? d : (d.name ?? String(d)),
            );
            setProducts(normalized);
          } else {
            setProducts([]);
          }
        }
      } catch (err) {
        console.error("fetch products error:", err);
        // don't set global error, just console and keep products empty
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const handleRowSelect = async (item) => {
    setErrorMsg("");
    try {
      const consultId =
        item?.consultation?.id ?? item?.id ?? item?.consultation_id;
      if (!consultId) {
        setErrorMsg("Clicked row has no consultation id.");
        return;
      }
      const data = await safeFetchJson(
        `${API_BASE}/optical_orders/consultation/${consultId}`,
      );
      const consultation = data?.consultation ?? data;
      const patient = data?.patient ?? consultation?.patient ?? {};
      const doctor = data?.doctor ?? consultation?.doctor ?? {};

      // basic top-level form fields
      setFormData((prev) => ({
        ...prev,
        uhid: patient?.custom_id ?? patient?.uhid ?? prev.uhid ?? "",
        name: patient?.name ?? prev.name ?? "",
        ageGender:
          patient?.age && patient?.gender
            ? `${patient.age}/${patient.gender}`
            : prev.ageGender,
        barcode: consultation?.barcode ?? prev.barcode ?? "",
        product: consultation?.product ?? prev.product ?? "",
        amount: consultation?.amount ?? prev.amount ?? "",
        consultation_id: consultation?.id ?? prev.consultation_id,
        patient_id: patient?.id ?? prev.patient_id,
        doctor_id: doctor?.id ?? prev.doctor_id,
        notes: consultation?.notes ?? prev.notes,
      }));

      // parse pog_data for lenses
      const pog = consultation?.pog_data ?? consultation?.pogData ?? {};
      const { rightDist, rightNear, leftDist, leftNear } = parsePogToLens(pog);

      setFormData((prev) => ({
        ...prev,
        rightDist: { ...prev.rightDist, ...rightDist },
        rightNear: { ...prev.rightNear, ...rightNear },
        leftDist: { ...prev.leftDist, ...leftDist },
        leftNear: { ...prev.leftNear, ...leftNear },
      }));

      // handle extra_options (array or object)
      const opts =
        consultation?.extra_options ??
        consultation?.extraOptions ??
        pog?.extra_options ??
        pog?.extraOptions ??
        {};
      if (Array.isArray(opts)) {
        const newOpts = { ...extraOptions };
        Object.keys(newOpts).forEach((k) => (newOpts[k] = opts.includes(k)));
        setExtraOptions(newOpts);
      } else if (opts && typeof opts === "object") {
        const newOpts = { ...extraOptions };
        Object.keys(newOpts).forEach((k) => (newOpts[k] = !!opts[k]));
        setExtraOptions(newOpts);
      } else {
        // if opts is a string (maybe comma separated)
        if (typeof opts === "string") {
          const arr = opts.split(",").map((s) => s.trim());
          const newOpts = { ...extraOptions };
          Object.keys(newOpts).forEach((k) => (newOpts[k] = arr.includes(k)));
          setExtraOptions(newOpts);
        }
      }
    } catch (err) {
      console.error("handleRowSelect error:", err);
      const snippet =
        (err.responseText && String(err.responseText).slice(0, 1000)) ||
        err.message;
      Swal.fire(
        "Error",
        `Failed to load consultation details:\n${snippet}`,
        "error",
      );
    }
  };

  // calculate net amount from price, discount, advance (never negative)
  const calculateNetAmount = (priceVal, discountVal, advanceVal) => {
    const price = Number(priceVal) || 0;
    const discount = Number(discountVal) || 0;
    const advance = Number(advanceVal) || 0;
    const net = price - discount - advance;
    return net > 0 ? net : 0;
  };

  // calculate balance = net - paid (never negative)
  const calculateBalance = (netVal, paidVal) => {
    const net = Number(netVal) || 0;
    const paid = Number(paidVal) || 0;
    const bal = net - paid;
    return bal > 0 ? bal : 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      const updated = { ...prev, [name]: value };

      // If price/discount/advance changed => recompute net_amount and amount
      if (["price", "discount", "advance"].includes(name)) {
        const priceVal = name === "price" ? value : prev.price;
        const discountVal = name === "discount" ? value : prev.discount;
        const advanceVal = name === "advance" ? value : prev.advance;

        const net = calculateNetAmount(priceVal, discountVal, advanceVal);
        updated.net_amount = net;
        // keep backwards-compatible 'amount' as net
        updated.amount = net;
      }

      // If cashTransactionAmount changed, update paid_amount too (so balance reacts)
      if (name === "cashTransactionAmount") {
        updated.paid_amount = value;
      }

      // If user edited paid_amount directly (e.g. we set it from modal) it will be used below.

      // Recalculate balance any time net_amount or paid_amount (or the inputs that affect them) changed
      const netToUse =
        Number(updated.net_amount) ||
        calculateNetAmount(updated.price, updated.discount, updated.advance);
      const paidToUse = Number(updated.paid_amount) || 0;
      updated.balance = calculateBalance(netToUse, paidToUse);

      return updated;
    });
  };

  const handleNestedChange = (stateKey, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [stateKey]: { ...(prev[stateKey] ?? {}), [field]: value },
    }));
  };

  const serializeExtraOptions = () =>
    Object.keys(extraOptions).filter((k) => extraOptions[k]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!formData.patient_id) {
      Swal.fire(
        "Error",
        "Patient not selected. Click a consultation row to prefill patient data.",
        "error",
      );
      return;
    }

    // Build paymentDetails in a way backend expects
    let paymentDetails = null;
    if (formData.paymentMethod === "cash") {
      paymentDetails = {
        date: formData.cashDate || null,
        deliveryDate: formData.cashDeliveryDate || null,
        transactionAmount: formData.cashTransactionAmount || null,
        returnAmount: formData.cashReturnAmount || null,
      };
    } else if (formData.paymentMethod) {
      paymentDetails = {
        txnDate: formData.txnDate || null,
        txnId: formData.txnId || null,
      };
    } else if (paymentInfo.method) {
      paymentDetails = {
        method: paymentInfo.method,
        txnId: paymentInfo.transactionId || null,
        amountPaid: paymentInfo.amount || null,
      };
    }

    // compute net amount if user has price/discount/advance but prefer explicit amount field if set
    let netAmount = Number(formData.amount) || null;
    if (netAmount === null || isNaN(netAmount)) {
      const price = Number(formData.price) || 0;
      const discount = Number(formData.discount) || 0;
      const advance = Number(formData.advance) || 0;
      const net = price - discount - advance;
      netAmount = net > 0 ? net : 0;
    }

    // Keep the user-entered balance (no auto-change) — saved as-is
    const payload = {
      consultation_id: formData.consultation_id,
      patient_id: formData.patient_id,
      doctor_id: formData.doctor_id,
      uhid: formData.uhid,
      product: formData.product,
      // NEW: include all price/advance/discount/balance/net_amount fields
      price: Number(formData.price) || 0,
      advance: Number(formData.advance) || 0,
      discount: Number(formData.discount) || 0,
      balance: formData.balance !== "" ? Number(formData.balance) : null,
      net_amount: netAmount,

      amount: netAmount, // existing 'amount' column continues to hold net amount (backwards-compatible)
      paymentMethod: formData.paymentMethod || paymentInfo.method || null,
      paymentDetails: paymentDetails,
      rightDist: formData.rightDist,
      rightNear: formData.rightNear,
      leftDist: formData.leftDist,
      leftNear: formData.leftNear,
      extra_options: serializeExtraOptions(),
      notes: formData.notes || null,
      intime: formData.intime,
    };

    try {
      const resData = await safeFetchJson(`${API_BASE}/optical_orders/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      Swal.fire("Success", "Optical order saved.", "success");
      // Optionally: refresh list or clear form
    } catch (err) {
      console.error("save optical order error:", err);
      const snippet =
        (err.responseText && String(err.responseText).slice(0, 1000)) ||
        err.message;
      Swal.fire("Error", `Failed to save order:\n${snippet}`, "error");
    }
  };

  const handleClear = () => {
    setFormData({
      uhid: "",
      name: "",
      ageGender: "",
      barcode: "",
      product: "",
      amount: "",
      price: "",
      advance: "",
      discount: "",
      balance: "",
      paymentMethod: "",
      cashDate: "",
      cashDeliveryDate: "",
      cashTransactionAmount: "",
      cashReturnAmount: "",
      txnDate: "",
      txnId: "",
      rightDist: { ...emptyLens },
      rightNear: { ...emptyLens },
      leftDist: { ...emptyLens },
      leftNear: { ...emptyLens },
      consultation_id: null,
      patient_id: null,
      doctor_id: null,
      notes: "",
    });
    setExtraOptions({
      Glass: false,
      Polycarbonate: false,
      "CR 39": false,
      Unifocal: false,
      "D'Bifocal": false,
      Kryptok: false,
      Progressive: false,
      "Office Lens": false,
      Tint: false,
      Photochromic: false,
      ARC: false,
      Polarised: false,
    });
    setErrorMsg("");
  };

  return (
    <div className="relative p-4 sm:p-6">
      <div className="flex justify-start mb-4">
        <button className="bg-[#F7DACD] text-gray-700 px-6 sm:px-8 py-2 rounded-full font-bold text-lg sm:text-xl shadow">
          New Order
        </button>
      </div>

      <div className="p-4 sm:p-6 bg-[#F7DACD] rounded-lg shadow-md">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Row 1 */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            {[
              { label: "UHID NO", name: "uhid" },
              { label: "Name", name: "name" },
              { label: "Age / Gender", name: "ageGender" },
              { label: "Barcode", name: "barcode", type: "text" },
            ].map((field) => (
              <div key={field.name} className="flex flex-col">
                <label className="mb-1 font-semibold">{field.label}</label>
                <input
                  type="text"
                  name={field.name}
                  value={formData[field.name] ?? ""}
                  onChange={handleChange}
                  className="border p-2 rounded w-full"
                />
              </div>
            ))}
          </div>

          {/* Row 2 */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="flex flex-col">
              <label className="mb-1 font-semibold">Product</label>
              {/* <-- replaced text input with dropdown populated from API */}
              <select
                name="product"
                value={formData.product ?? ""}
                onChange={handleChange}
                className="border p-2 rounded w-full"
              >
                <option value="">-- Select Product --</option>
                {products.map((p, idx) => (
                  <option key={idx} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col">
              <label className="mb-1 font-semibold">Price</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                className="border p-2 rounded w-full"
              />
            </div>

            <div className="flex flex-col">
              <label className="mb-1 font-semibold">Advance</label>
              <input
                type="number"
                name="advance"
                value={formData.advance}
                onChange={handleChange}
                className="border p-2 rounded w-full"
              />
            </div>

            <div className="flex flex-col">
              <label className="mb-1 font-semibold">Discount</label>
              <input
                type="number"
                name="discount"
                value={formData.discount}
                onChange={handleChange}
                className="border p-2 rounded w-full"
              />
            </div>
          </div>

          {/* THIRD ROW */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="flex flex-col">
              <label className="mb-1 font-semibold">Balance</label>
              <input
                type="number"
                name="balance"
                value={formData.balance}
                onChange={handleChange}
                className="border p-2 rounded w-full"
              />
            </div>

            {/* AMOUNT */}
            <div className="flex flex-col">
              <label className="mb-1 font-semibold">Net Amount</label>
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                className="border p-2 rounded w-full"
              />
            </div>

            {/* PAYMENT METHOD SELECT */}
            <div className="flex flex-col">
              <label className="mb-1 font-semibold">Payment Method</label>
              <select
                name="paymentMethod"
                value={formData.paymentMethod}
                onChange={(e) => {
                  handleChange(e);
                  setSelectedPayment(e.target.value);
                }}
                className="border p-2 rounded w-full"
              >
                <option value="">Select Method</option>
                <option value="cash">Cash</option>
                <option value="credit">Credit Card</option>
                <option value="debit">Debit Card</option>
                <option value="upi">UPI</option>
                <option value="netbanking">Net Banking</option>
              </select>
            </div>
          </div>

          {/* Conditional payment rows */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mt-4">
            {selectedPayment === "cash" && (
              <>
                <div className="flex flex-col">
                  <label className="mb-1 font-semibold">Expired Date</label>
                  <input
                    type="date"
                    name="cashDate"
                    value={formData.cashDate ?? ""}
                    onChange={handleChange}
                    className="border p-2 rounded"
                  />
                </div>
                <div className="flex flex-col">
                  <label className="mb-1 font-semibold">Delivery Date</label>
                  <input
                    type="date"
                    name="cashDeliveryDate"
                    value={formData.cashDeliveryDate ?? ""}
                    onChange={handleChange}
                    className="border p-2 rounded"
                  />
                </div>
              </>
            )}

            {selectedPayment !== "cash" && selectedPayment !== "" && (
              <>
                <div className="flex flex-col">
                  <label className="mb-1 font-semibold">Expired Date</label>
                  <input
                    type="date"
                    name="cashDate"
                    value={formData.cashDate ?? ""}
                    onChange={handleChange}
                    className="border p-2 rounded"
                  />
                </div>
                <div className="flex flex-col">
                  <label className="mb-1 font-semibold">Delivery Date</label>
                  <input
                    type="date"
                    name="cashDeliveryDate"
                    value={formData.cashDeliveryDate ?? ""}
                    onChange={handleChange}
                    className="border p-2 rounded"
                  />
                </div>
                <div className="flex flex-col">
                  <label className="mb-1 font-semibold">Transaction Date</label>
                  <input
                    type="date"
                    name="txnDate"
                    value={formData.txnDate ?? ""}
                    onChange={handleChange}
                    className="border p-2 rounded"
                  />
                </div>
                <div className="flex flex-col">
                  <label className="mb-1 font-semibold">Transaction ID</label>
                  <input
                    type="text"
                    name="txnId"
                    value={formData.txnId ?? ""}
                    onChange={handleChange}
                    className="border p-2 rounded"
                  />
                </div>
              </>
            )}
          </div>

          {/* Right / Left headings */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-center font-bold text-xl mb-2">
            <div className="bg-[#7E4363] md:w-[540px] md:ml-32 text-white py-3 rounded">
              RIGHT
            </div>
            <div className="bg-[#7E4363] md:w-[540px] md:ml-32 text-white py-3 rounded">
              LEFT
            </div>
          </div>

          {/* Lens inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {["right", "left"].map((side) => {
              const DistKey = `${side}Dist`;
              const NearKey = `${side}Near`;
              return (
                <div key={side} className="p-4 w-full">
                  <div className="grid grid-cols-5 gap-2 mb-3 p-2 rounded font-bold text-sm text-gray-700">
                    <span></span>
                    <span className="text-center">SPH</span>
                    <span className="text-center">CYL</span>
                    <span className="text-center">AXIS</span>
                    <span className="text-center">VA</span>
                  </div>

                  {[
                    { label: "Dist", key: DistKey },
                    { label: "Near", key: NearKey },
                  ].map((pos) => (
                    <div
                      key={pos.key}
                      className="grid grid-cols-5 gap-2 items-center mb-3"
                    >
                      <label className="font-bold text-sm">{pos.label}</label>
                      {["sph", "cyl", "axis", "va"].map((field) => (
                        <input
                          key={field}
                          type="text"
                          value={lensValue(pos.key, field)}
                          onChange={(e) =>
                            handleNestedChange(pos.key, field, e.target.value)
                          }
                          className="border p-2 rounded w-full"
                        />
                      ))}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>

          {/* Checkboxes */}
          <div className="p-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {Object.keys(extraOptions).map((opt) => (
                <label
                  key={opt}
                  className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-lg"
                >
                  <input
                    type="checkbox"
                    checked={extraOptions[opt]}
                    onChange={(e) =>
                      setExtraOptions((prev) => ({
                        ...prev,
                        [opt]: e.target.checked,
                      }))
                    }
                  />
                  <span className="font-medium text-sm">{opt}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Submit / Clear */}
          <div className="flex flex-col sm:flex-row justify-end gap-3">
            <button
              type="submit"
              className="bg-green-600 text-white px-6 py-2 rounded font-bold w-full sm:w-auto"
            >
              SUBMIT
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="bg-red-500 text-white px-6 py-2 rounded font-bold w-full sm:w-auto"
            >
              CLEAR
            </button>
          </div>
        </form>
      </div>

      {/* Orders table and errors */}
      <div className="mt-8 p-4 overflow-x-auto">
        <h2 className="text-lg font-bold mb-4">Orders List</h2>

        {errorMsg && (
          <pre
            className="bg-red-50 text-red-700 p-3 rounded mb-4 whitespace-pre-wrap"
            style={{ maxHeight: 240, overflow: "auto" }}
          >
            {errorMsg}
          </pre>
        )}

        {loading ? (
          <div>Loading...</div>
        ) : (
          <>
            <table className="w-full table-auto border-collapse">
              <thead className="bg-gray-900 text-white">
                <tr>
                  <th className="px-4 h-14 py-2 text-left">Patient Name</th>
                  <th className="px-4 py-2 text-left">Doctor Name</th>
                  <th className="px-4 py-2 text-left">Visit Date</th>
                  <th className="px-4 py-2 text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {(() => {
                  const indexOfLastItem = currentPage * itemsPerPage;
                  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
                  const currentItems = ordersList.slice(
                    indexOfFirstItem,
                    indexOfLastItem,
                  );
                  const totalPages = Math.ceil(
                    ordersList.length / itemsPerPage,
                  );

                  if (ordersList.length === 0) {
                    return (
                      <tr>
                        <td
                          colSpan="4"
                          className="border px-4 py-2 text-center"
                        >
                          No consultations found
                        </td>
                      </tr>
                    );
                  }

                  return (
                    <>
                      {currentItems.map((item, index) => {
                        const consultation = item.consultation ?? item;
                        const patient =
                          item.patient ?? consultation.patient ?? {};
                        const doctor = item.doctor ?? consultation.doctor ?? {};
                        const createdAt =
                          consultation?.created_at ??
                          consultation?.createdAt ??
                          "";
                        const displayDate = createdAt
                          ? new Date(createdAt).toLocaleDateString()
                          : "—";
                        return (
                          <tr
                            key={index}
                            className="cursor-pointer hover:bg-gray-100"
                            onClick={() => handleRowSelect(item)}
                          >
                            <td className="border px-4 py-2">
                              {patient?.name ?? "—"}
                            </td>
                            <td className="border px-4 py-2">
                              {doctor?.name ?? "—"}
                            </td>
                            <td className="border px-4 py-2">{displayDate}</td>
                            <td className="border px-4 py-2">
                              {consultation?.consult_status ?? "—"}
                            </td>
                          </tr>
                        );
                      })}
                    </>
                  );
                })()}
              </tbody>
            </table>

            {/* Pagination Controls */}
            {(() => {
              const totalPages = Math.ceil(ordersList.length / itemsPerPage);
              if (totalPages <= 1) return null;

              return (
                <div className="flex justify-center items-center gap-2 mt-8 mb-8 pb-4">
                  <button
                    onClick={() => setCurrentPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className={`px-4 py-2 rounded-lg border ${
                      currentPage === 1
                        ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                        : "bg-white text-[#7E4363] hover:bg-[#7E4363] hover:text-white border-[#7E4363]"
                    } transition-colors`}
                  >
                    Prev
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (number) => (
                      <button
                        key={number}
                        onClick={() => setCurrentPage(number)}
                        className={`px-4 py-2 rounded-lg border ${
                          currentPage === number
                            ? "bg-[#7E4363] text-white border-[#7E4363]"
                            : "bg-white text-[#7E4363] hover:bg-[#7E4363] hover:text-white border-[#7E4363]"
                        } transition-colors`}
                      >
                        {number}
                      </button>
                    ),
                  )}
                  <button
                    onClick={() => setCurrentPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className={`px-4 py-2 rounded-lg border ${
                      currentPage === totalPages
                        ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                        : "bg-white text-[#7E4363] hover:bg-[#7E4363] hover:text-white border-[#7E4363]"
                    } transition-colors`}
                  >
                    Next
                  </button>
                </div>
              );
            })()}
          </>
        )}
      </div>

      {/* Payment modal (kept minimal) */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl w-80">
            <h2 className="text-lg font-bold mb-4 text-center">Payment</h2>
            <label className="font-semibold">Payment Method</label>
            <select
              className="border p-2 rounded w-full mb-3"
              value={paymentInfo.method}
              onChange={(e) =>
                setPaymentInfo((p) => ({ ...p, method: e.target.value }))
              }
            >
              <option value="">Select</option>
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Card">Card</option>
            </select>
            <label className="font-semibold">Amount Paid</label>
            <input
              type="number"
              className="border p-2 rounded w-full mb-3"
              value={paymentInfo.amount}
              onChange={(e) =>
                setPaymentInfo((p) => ({ ...p, amount: e.target.value }))
              }
            />
            {paymentInfo.method !== "Cash" && (
              <>
                <label className="font-semibold">Transaction ID</label>
                <input
                  type="text"
                  className="border p-2 rounded w-full mb-3"
                  value={paymentInfo.transactionId}
                  onChange={(e) =>
                    setPaymentInfo((p) => ({
                      ...p,
                      transactionId: e.target.value,
                    }))
                  }
                />
              </>
            )}
            <div className="flex justify-between mt-4">
              <button
                className="bg-gray-400 text-white px-4 py-2 rounded"
                onClick={() => setShowPaymentModal(false)}
              >
                Cancel
              </button>
              <button
                className="bg-green-600 text-white px-4 py-2 rounded"
                onClick={() => {
                  setFormData((prev) => ({
                    ...prev,
                    paymentMethod: paymentInfo.method,
                    amount: paymentInfo.amount,
                    txnId: paymentInfo.transactionId,
                  }));
                  setShowPaymentModal(false);
                }}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
