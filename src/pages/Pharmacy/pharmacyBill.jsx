// Pharmacy Bill Page
import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";

export default function PharmacyBill() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const API_BASE = import.meta.env.VITE_API_BASE;

  const [formData, setFormData] = useState({
    uhid: "",
    name: "",
    op: "",
    billdate: new Date().toISOString().split("T")[0],
    billtype: "General",
    barcode: "",
    paymentMethod: "",
    cashDate: "",
    cashTransactionAmount: "",
    cashReturnAmount: "",
    txnDate: "",
    txnId: "",
    intime: new Date().toISOString(),
  });

  const [ordersList, setOrdersList] = useState([]);
  const [selectedPayment, setSelectedPayment] = useState("");
  const [savedBill, setSavedBill] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  /* ===================== AUTO FILL ===================== */
  useEffect(() => {
    if (!state?.id) return;

    setLoading(true);
    axios
      .get(`${API_BASE}/api/pharmacy/consultation-details/${state.id}`)
      .then((res) => {
        const data = res.data;
        setFormData((prev) => ({
          ...prev,
          uhid: data.uhid || "",
          name: data.patient_name || "",
          op: data.consultation_id || "",
          billdate: state.date || new Date().toISOString().split("T")[0],
        }));

        if (Array.isArray(data.medicines)) {
          const mapped = data.medicines.map((m) => {
            const qty = Number(m.quantity || 1);
            const price = 0; // Default price to 0, user will fill
            const discount = 0;
            const advance = 0;
            const balance = qty * price - discount - advance;

            return {
              medicine_name: m.item_name || m.name || "",
              quantity: qty,
              price: price,
              discount: discount,
              gst: 0,
              advance: advance,
              balance: balance >= 0 ? balance : 0,
              amount: balance >= 0 ? balance : 0,
            };
          });

          setOrdersList(mapped);
        }
      })
      .catch(() => console.error("Consultation fetch failed"))
      .finally(() => setLoading(false));
  }, [state, API_BASE]);

  const handleItemChange = (index, field, value) => {
    const updatedList = [...ordersList];
    updatedList[index] = { ...updatedList[index], [field]: value };

    // Recalculate item amount
    const qty = Number(updatedList[index].quantity) || 0;
    const price = Number(updatedList[index].price) || 0;
    const discount = Number(updatedList[index].discount) || 0;
    const advance = Number(updatedList[index].advance) || 0;

    const baseAmount = qty * price;
    const balance = baseAmount - advance - discount;

    updatedList[index].balance = balance >= 0 ? Number(balance.toFixed(2)) : 0;
    updatedList[index].amount = updatedList[index].balance;

    setOrdersList(updatedList);

    // Clear item error if it exists
    const errorKey = `item_${index}_${field}`;
    if (errors[errorKey]) {
      setErrors((prev) => {
        const newErrs = { ...prev };
        delete newErrs[errorKey];
        return newErrs;
      });
    }
  };

  const addItem = () => {
    setOrdersList((prev) => [
      ...prev,
      {
        medicine_name: "",
        quantity: 1,
        price: 0,
        discount: 0,
        gst: 0,
        advance: 0,
        balance: 0,
        amount: 0,
      },
    ]);
  };

  const removeItem = (index) => {
    setOrdersList((prev) => prev.filter((_, i) => i !== index));
    // Clear errors related to this index and shift others
    setErrors((prev) => {
      const newErrs = {};
      Object.keys(prev).forEach((key) => {
        if (!key.startsWith(`item_${index}_`)) {
          // This is a bit complex to shift all keys, let's just clear for now or simple re-map
          if (!key.includes(`item_`)) newErrs[key] = prev[key];
        }
      });
      return newErrs;
    });
  };

  const calculateTotal = () => {
    return ordersList
      .reduce((sum, item) => sum + (Number(item.amount) || 0), 0)
      .toFixed(2);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const newErrs = { ...prev };
        delete newErrs[name];
        return newErrs;
      });
    }

    // Auto-fill amount paid if payment method is selected
    if (name === "paymentMethod" && value && !formData.cashTransactionAmount) {
      setFormData((prev) => ({
        ...prev,
        cashTransactionAmount: calculateTotal(),
        cashDate: new Date().toISOString().split("T")[0],
        txnDate: new Date().toISOString().split("T")[0],
      }));
    }
  };

  const handleClear = () => {
    setFormData({
      uhid: "",
      name: "",
      op: "",
      billdate: new Date().toISOString().split("T")[0],
      billtype: "General",
      barcode: "",
      paymentMethod: "",
      cashDate: "",
      cashTransactionAmount: "",
      cashReturnAmount: "",
      txnDate: "",
      txnId: "",
      intime: new Date().toISOString(),
    });
    setOrdersList([]);
    setSelectedPayment("");
    setSavedBill(null);
    setErrors({});
  };

  const validateForm = () => {
    const newErrors = {};

    // Patient Validation
    if (!formData.name) newErrors.name = "Required";
    if (!formData.uhid) newErrors.uhid = "Required";
    if (!formData.paymentMethod) newErrors.paymentMethod = "Required";

    // Items Validation
    if (ordersList.length === 0) {
      Swal.fire("Warning", "Add at least one medicine", "warning");
      return false;
    }

    ordersList.forEach((item, index) => {
      if (!item.medicine_name)
        newErrors[`item_${index}_medicine_name`] = "Required";
      if (Number(item.quantity) <= 0)
        newErrors[`item_${index}_quantity`] = "Required";
      if (Number(item.price) <= 0)
        newErrors[`item_${index}_price`] = "Required";
    });

    // Payment Details Validation
    if (formData.paymentMethod === "cash") {
      if (!formData.cashDate) newErrors.cashDate = "Required";
      if (!formData.cashTransactionAmount)
        newErrors.cashTransactionAmount = "Required";
    } else if (formData.paymentMethod && formData.paymentMethod !== "cash") {
      if (!formData.txnId) newErrors.txnId = "Required";
      if (!formData.txnDate) newErrors.txnDate = "Required";
      if (!formData.cashTransactionAmount)
        newErrors.cashTransactionAmount = "Required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      Swal.fire(
        "Attention",
        "Please fix the highlighted errors before submitting.",
        "error",
      );
      return;
    }

    const payload = {
      bill: {
        uhid: formData.uhid,
        patient_name: formData.name,
        billdate: formData.billdate,
        billtype: formData.billtype || null,
        paymentMethod: formData.paymentMethod || null,
        remarks: "",
        cashDate: formData.cashDate || null,
        cashTransactionAmount: Number(formData.cashTransactionAmount || 0),
        cashReturnAmount: Number(formData.cashReturnAmount || 0),
        txnDate: formData.txnDate || null,
        txnId: formData.txnId || null,
        intime: formData.intime,
      },
      items: ordersList.map((item) => ({
        medicine_name: item.medicine_name,
        quantity: Number(item.quantity),
        price: Number(item.price),
        advance: Number(item.advance) || 0,
        discount: Number(item.discount) || 0,
        gst: Number(item.gst) || 0,
        balance: Number(item.balance),
        amount: Number(item.amount),
      })),
      consultation_id: state?.id || null,
    };

    try {
      setLoading(true);
      const res = await axios.post(`${API_BASE}/api/pharmacy/bill`, payload);
      setSavedBill(res.data);
      Swal.fire({
        title: "Success",
        text: "Pharmacy Bill Saved Successfully",
        icon: "success",
        showCancelButton: true,
        cancelButtonText: "Close",
      });
    } catch (err) {
      console.error(err.response?.data || err);
      Swal.fire("Error", "Error saving bill", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4 sm:p-6 md:p-8 font-poppins text-gray-800">
      {/* Print Styles */}
      <style>{`
        @media print {
          @page { size: auto; margin: 10mm; }
          body { background: white !important; }
          .no-print { display: none !important; }
          .print-only { display: block !important; }
          .shadow-xl, .shadow-lg { shadow: none !important; box-shadow: none !important; }
          .bg-gray-100 { background: white !important; }
          .rounded-3xl, .rounded-full { border-radius: 0 !important; }
          .print-container { padding: 0 !important; margin: 0 !important; width: 100% !important; }
        }
        .print-only { display: none; }
      `}</style>

      <div className="max-w-7xl mx-auto print-container">
        <div className="flex justify-between items-center mb-6 no-print">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-[#7E4363] font-bold hover:underline"
          >
            &larr; Back
          </button>
          <div className="bg-[#7E4363] text-white px-8 py-2.5 rounded-full font-bold text-xl shadow-lg">
            Pharmacy Billing
          </div>
          <div className="w-20"></div>
        </div>

        {loading && !savedBill && (
          <div className="flex justify-center items-center py-20 no-print">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#7E4363]"></div>
          </div>
        )}

        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100 mb-8 no-print">
          <div className="bg-[#F7DACD]/30 p-8">
            <form className="space-y-8">
              {/* PATIENT INFO */}
              <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                {[
                  { label: "UHID NO", name: "uhid" },
                  { label: "OP/IP NO", name: "op" },
                  { label: "Patient Name", name: "name" },
                  { label: "Bill Type", name: "billtype" },
                  { label: "Barcode", name: "barcode" },
                ].map((f) => (
                  <div key={f.name}>
                    <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                      {f.label}
                    </label>
                    <input
                      name={f.name}
                      value={formData[f.name]}
                      onChange={handleChange}
                      className={`w-full bg-white border ${errors[f.name] ? "border-red-500" : "border-gray-200"} p-3 rounded-xl focus:ring-2 focus:ring-[#7E4363] outline-none transition-all`}
                    />
                    {errors[f.name] && (
                      <p className="text-red-500 text-xs mt-1 font-bold">
                        {errors[f.name]}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {/* MEDICINES TABLE */}
              <div className="mt-8 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-bold text-gray-700 uppercase tracking-widest">
                    Medicines & Items
                  </h3>
                  <button
                    type="button"
                    onClick={addItem}
                    className="bg-[#7E4363] text-white px-6 py-2 rounded-xl font-bold text-sm hover:bg-[#6A3854] shadow-md transition-all flex items-center gap-2"
                  >
                    <span>+</span> Add New Item
                  </button>
                </div>
                <div className="overflow-hidden rounded-2xl border border-gray-100">
                  <table className="w-full border-collapse bg-white shadow-sm text-sm">
                    <thead className="bg-[#7E4363] text-white">
                      <tr>
                        <th className="p-4 text-left font-bold uppercase tracking-wider">
                          Medicine
                        </th>
                        <th className="p-4 text-left w-24 font-bold uppercase tracking-wider">
                          Qty
                        </th>
                        <th className="p-4 text-left w-32 font-bold uppercase tracking-wider">
                          Price (₹)
                        </th>
                        <th className="p-4 text-left w-32 font-bold uppercase tracking-wider">
                          Disc (₹)
                        </th>
                        <th className="p-4 text-left w-24 font-bold uppercase tracking-wider">
                          GST %
                        </th>
                        <th className="p-4 text-left w-24 font-bold uppercase tracking-wider">
                          Adv (₹)
                        </th>
                        <th className="p-4 text-left w-32 font-bold uppercase tracking-wider text-right pr-8">
                          Amount (₹)
                        </th>
                        <th className="p-4 text-center w-16 font-bold uppercase tracking-wider no-print">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {ordersList.map((item, index) => (
                        <tr
                          key={index}
                          className="hover:bg-gray-50 transition-colors"
                        >
                          <td className="p-3">
                            <input
                              value={item.medicine_name}
                              onChange={(e) =>
                                handleItemChange(
                                  index,
                                  "medicine_name",
                                  e.target.value,
                                )
                              }
                              className={`w-full p-2.5 border ${errors[`item_${index}_medicine_name`] ? "border-red-500" : "border-gray-200"} rounded-lg focus:ring-1 focus:ring-[#7E4363] outline-none`}
                              placeholder="Name"
                            />
                            {errors[`item_${index}_medicine_name`] && (
                              <p className="text-red-500 text-[10px] mt-0.5">
                                {errors[`item_${index}_medicine_name`]}
                              </p>
                            )}
                          </td>
                          <td className="p-3">
                            <input
                              type="number"
                              value={item.quantity}
                              onChange={(e) =>
                                handleItemChange(
                                  index,
                                  "quantity",
                                  e.target.value,
                                )
                              }
                              className={`w-full p-2.5 border ${errors[`item_${index}_quantity`] ? "border-red-500" : "border-gray-200"} rounded-lg focus:ring-1 focus:ring-[#7E4363] outline-none`}
                            />
                            {errors[`item_${index}_quantity`] && (
                              <p className="text-red-500 text-[10px] mt-0.5">
                                {errors[`item_${index}_quantity`]}
                              </p>
                            )}
                          </td>
                          <td className="p-3">
                            <input
                              type="number"
                              value={item.price}
                              onChange={(e) =>
                                handleItemChange(index, "price", e.target.value)
                              }
                              className={`w-full p-2.5 border ${errors[`item_${index}_price`] ? "border-red-500" : "border-gray-200"} rounded-lg focus:ring-1 focus:ring-[#7E4363] outline-none font-semibold text-green-700`}
                            />
                            {errors[`item_${index}_price`] && (
                              <p className="text-red-500 text-[10px] mt-0.5">
                                {errors[`item_${index}_price`]}
                              </p>
                            )}
                          </td>
                          <td className="p-3">
                            <input
                              type="number"
                              value={item.discount}
                              onChange={(e) =>
                                handleItemChange(
                                  index,
                                  "discount",
                                  e.target.value,
                                )
                              }
                              className="w-full p-2.5 border border-gray-200 rounded-lg focus:ring-1 focus:ring-[#7E4363] outline-none"
                            />
                          </td>
                          <td className="p-3">
                            <input
                              type="number"
                              value={item.gst}
                              onChange={(e) =>
                                handleItemChange(index, "gst", e.target.value)
                              }
                              className="w-full p-2.5 border border-gray-200 rounded-lg focus:ring-1 focus:ring-[#7E4363] outline-none"
                            />
                          </td>
                          <td className="p-3">
                            <input
                              type="number"
                              value={item.advance}
                              onChange={(e) =>
                                handleItemChange(
                                  index,
                                  "advance",
                                  e.target.value,
                                )
                              }
                              className="w-full p-2.5 border border-gray-200 rounded-lg focus:ring-1 focus:ring-[#7E4363] outline-none"
                            />
                          </td>
                          <td className="p-3 text-right pr-8">
                            <div className="font-bold text-lg text-[#7E4363]">
                              {item.amount}
                            </div>
                          </td>
                          <td className="p-3 text-center no-print">
                            <button
                              type="button"
                              onClick={() => removeItem(index)}
                              className="text-red-400 hover:text-red-600 transition-colors p-2"
                              title="Remove Item"
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-5 w-5"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* TOTAL AND PAYMENT */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-6">
                <div className="space-y-6">
                  <div className="flex items-center gap-6">
                    <label className="font-bold text-gray-700 w-32 uppercase text-sm tracking-wide">
                      Bill Date
                    </label>
                    <input
                      type="date"
                      name="billdate"
                      value={formData.billdate}
                      onChange={handleChange}
                      className="border border-gray-200 p-3 rounded-xl w-full focus:ring-2 focus:ring-[#7E4363] outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-6">
                      <label className="font-bold text-gray-700 w-32 uppercase text-sm tracking-wide">
                        Payment
                      </label>
                      <select
                        name="paymentMethod"
                        value={selectedPayment}
                        onChange={(e) => {
                          setSelectedPayment(e.target.value);
                          handleChange(e);
                        }}
                        className={`border ${errors.paymentMethod ? "border-red-500" : "border-gray-200"} p-3 rounded-xl w-full focus:ring-2 focus:ring-[#7E4363] outline-none`}
                      >
                        <option value="">Select Method</option>
                        <option value="cash">Cash</option>
                        <option value="credit">Credit Card</option>
                        <option value="debit">Debit Card</option>
                        <option value="upi">UPI</option>
                        <option value="netbanking">Net Banking</option>
                      </select>
                    </div>
                    {errors.paymentMethod && (
                      <p className="text-red-500 text-xs ml-[152px] font-bold">
                        {errors.paymentMethod}
                      </p>
                    )}
                  </div>
                </div>

                <div className="bg-[#7E4363] p-8 rounded-3xl shadow-inner flex flex-col justify-center">
                  <div className="flex justify-between items-center text-white">
                    <span className="text-xl font-medium opacity-80 uppercase tracking-widest text-white/80">
                      Net Amount Due
                    </span>
                    <span className="text-4xl font-black">
                      ₹ {calculateTotal()}
                    </span>
                  </div>
                </div>
              </div>

              {/* PAYMENT DETAILS */}
              {selectedPayment && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 bg-white/50 p-6 rounded-2xl border border-dashed border-[#7E4363]/30">
                  {selectedPayment === "cash" ? (
                    <>
                      <div>
                        <label className="block text-xs font-bold mb-1 uppercase opacity-60">
                          Date
                        </label>
                        <input
                          type="date"
                          name="cashDate"
                          value={formData.cashDate}
                          onChange={handleChange}
                          className={`w-full border ${errors.cashDate ? "border-red-500" : "border-gray-200"} p-2 rounded-lg`}
                        />
                        {errors.cashDate && (
                          <p className="text-red-500 text-[10px] mt-0.5 font-bold">
                            {errors.cashDate}
                          </p>
                        )}
                      </div>
                      <div>
                        <label className="block text-xs font-bold mb-1 uppercase opacity-60">
                          Return Amount
                        </label>
                        <input
                          type="number"
                          name="cashReturnAmount"
                          value={formData.cashReturnAmount}
                          onChange={handleChange}
                          className="w-full border p-2 rounded-lg"
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <label className="block text-xs font-bold mb-1 uppercase opacity-60">
                          Date
                        </label>
                        <input
                          type="date"
                          name="txnDate"
                          value={formData.txnDate}
                          onChange={handleChange}
                          className={`w-full border ${errors.txnDate ? "border-red-500" : "border-gray-200"} p-2 rounded-lg`}
                        />
                        {errors.txnDate && (
                          <p className="text-red-500 text-[10px] mt-0.5 font-bold">
                            {errors.txnDate}
                          </p>
                        )}
                      </div>
                      <div>
                        <label className="block text-xs font-bold mb-1 uppercase opacity-60">
                          Transaction ID
                        </label>
                        <input
                          type="text"
                          name="txnId"
                          value={formData.txnId}
                          onChange={handleChange}
                          className={`w-full border ${errors.txnId ? "border-red-500" : "border-gray-200"} p-2 rounded-lg`}
                        />
                        {errors.txnId && (
                          <p className="text-red-500 text-[10px] mt-0.5 font-bold">
                            {errors.txnId}
                          </p>
                        )}
                      </div>
                      <div>
                        <label className="block text-xs font-bold mb-1 uppercase opacity-60">
                          Amount Paid
                        </label>
                        <input
                          type="number"
                          name="cashTransactionAmount"
                          value={formData.cashTransactionAmount}
                          onChange={handleChange}
                          className={`w-full border ${errors.cashTransactionAmount ? "border-red-500" : "border-gray-200"} p-2 rounded-lg`}
                        />
                        {errors.cashTransactionAmount && (
                          <p className="text-red-500 text-[10px] mt-0.5 font-bold">
                            {errors.cashTransactionAmount}
                          </p>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )}

              <div className="flex justify-end gap-6 pt-8 border-t border-gray-100">
                <button
                  type="button"
                  onClick={handleClear}
                  className="px-10 py-3 rounded-full border border-red-200 text-red-600 font-bold hover:bg-red-50 transition-all uppercase tracking-widest text-sm"
                >
                  Clear All
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="px-12 py-3 rounded-full bg-green-700 text-white font-bold hover:bg-green-800 shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1 uppercase tracking-widest text-sm disabled:opacity-50 disabled:transform-none"
                >
                  {loading ? "Processing..." : "Complete Checkout"}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* SAVED BILL DISPLAY (INVOICE) */}
        {savedBill && (
          <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100 animate-fade-in print:shadow-none print:border-none print:m-0">
            <div className="bg-[#7E4363] p-6 text-white flex justify-between items-center no-print">
              <div>
                <h3 className="text-xl font-bold">Transaction Confirmed</h3>
                <p className="text-sm opacity-80">
                  Bill ID: {savedBill.bill_id}
                </p>
              </div>
              <button
                onClick={() => window.print()}
                className="bg-white text-[#7E4363] px-6 py-2 rounded-full font-bold text-sm hover:bg-gray-100"
              >
                PRINT RECEIPT
              </button>
            </div>

            {/* Printable Invoice Header (Visible only in print) */}
            <div className="print-only p-8 border-b-2 border-gray-200">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h1 className="text-4xl font-black text-[#7E4363] mb-2">
                    PHARMACY INVOICE
                  </h1>
                  <p className="text-gray-500 font-bold">
                    Bill ID: {savedBill.bill_id}
                  </p>
                </div>
                <div className="text-right">
                  <h2 className="text-xl font-bold text-gray-800 uppercase trackers-widest">
                    Hospease
                  </h2>
                  <p className="text-sm text-gray-500">Address Line 1, City</p>
                  <p className="text-sm text-gray-500">
                    Contact: +91 XXXXXXXXXX
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-12 bg-gray-50 p-6 rounded-2xl">
                <div className="space-y-1">
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">
                    Billed To
                  </p>
                  <p className="text-lg font-black text-gray-800 uppercase">
                    {formData.name}
                  </p>
                  <p className="text-sm text-gray-600 font-bold">
                    UHID: {formData.uhid}
                  </p>
                  <p className="text-sm text-gray-600 font-bold">
                    OP/IP: {formData.op}
                  </p>
                </div>
                <div className="text-right space-y-1">
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">
                    Bill Details
                  </p>
                  <p className="text-sm font-bold text-gray-800">
                    Date: {formData.billdate}
                  </p>
                  <p className="text-sm font-bold text-gray-800">
                    Type: {formData.billtype}
                  </p>
                  <p className="text-sm font-bold text-gray-800">
                    Payment: {formData.paymentMethod.toUpperCase()}
                  </p>
                </div>
              </div>
            </div>

            {/* Invoice Body (Visible in screen and print) */}
            <div className="p-8">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b-2 border-gray-100 text-gray-400 text-left uppercase text-xs font-bold">
                    <th className="py-4">Product</th>
                    <th className="py-4">Qty</th>
                    <th className="py-4">Price</th>
                    <th className="py-4">Disc</th>
                    <th className="py-4">GST</th>
                    <th className="py-4 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {savedBill.items.map((item, i) => (
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="py-4 font-bold text-gray-800">
                        {item.medicine_name}
                      </td>
                      <td className="py-4 font-semibold">{item.quantity}</td>
                      <td className="py-4 font-semibold">₹{item.price}</td>
                      <td className="py-4 font-semibold text-red-500">
                        ₹{item.discount}
                      </td>
                      <td className="py-4 font-semibold">{item.gst}%</td>
                      <td className="py-4 text-right font-black text-[#7E4363]">
                        ₹{item.amount}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-[#7E4363]/20">
                    <td
                      colSpan="5"
                      className="py-6 text-right font-bold text-gray-500 uppercase tracking-widest text-xs"
                    >
                      Total Amount Paid
                    </td>
                    <td className="py-6 text-right font-black text-3xl text-[#7E4363]">
                      ₹ {calculateTotal()}
                    </td>
                  </tr>
                </tfoot>
              </table>

              {/* Thank you note (Print only) */}
              <div className="print-only mt-20 border-t pt-8 text-center">
                <p className="text-gray-400 text-[10px] font-bold uppercase tracking-[0.2em] mb-2">
                  Thank you for visiting
                </p>
                <p className="text-xs text-gray-500 italic">
                  This is a computer generated invoice and doesn't require a
                  signature.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
