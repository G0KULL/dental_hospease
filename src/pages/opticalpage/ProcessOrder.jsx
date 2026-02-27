// ProcessOrder.jsx
import { useState, useEffect } from "react";
import axios from "axios";

export default function ProcessOrder() {
  const API_BASE = import.meta.env.VITE_API_BASE;

  const [filters, setFilters] = useState({
    doctor: "",
    fromDate: "",
    toDate: "",
    status: "",
  });

  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);

  /** 📄 PAGINATION LOGIC */
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // -------------------------------
  // Fetch All Optical Orders
  // -------------------------------
  const fetchOrders = async () => {
    try {
      const res = await axios.get(`${API_BASE}/optical_orders/full`);
      console.log("Fetched Orders:", res.data);
      const sortedData = (res.data || []).sort(
        (a, b) => (b.order?.id || 0) - (a.order?.id || 0),
      );
      setOrders(sortedData);
      setFilteredOrders(sortedData);
    } catch (err) {
      console.error("Error fetching orders:", err);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // -------------------------------
  // Input Change Handler
  // -------------------------------
  const handleChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  // -------------------------------
  // Search / Filter Orders
  // -------------------------------
  const handleSearch = () => {
    let result = [...orders];

    // doctor filter by doctor name
    if (filters.doctor.trim() !== "") {
      result = result.filter((o) =>
        o.doctor?.name?.toLowerCase().includes(filters.doctor.toLowerCase()),
      );
    }

    // status filter
    if (filters.status !== "") {
      result = result.filter((o) =>
        o.order.order_status
          .toLowerCase()
          .includes(filters.status.toLowerCase()),
      );
    }

    // date range filter (order created_at)
    if (filters.fromDate !== "") {
      result = result.filter(
        (o) => new Date(o.order.created_at) >= new Date(filters.fromDate),
      );
    }

    if (filters.toDate !== "") {
      result = result.filter(
        (o) => new Date(o.order.created_at) <= new Date(filters.toDate),
      );
    }

    // Sort by order id descending
    result.sort((a, b) => (b.order?.id || 0) - (a.order?.id || 0));

    setFilteredOrders(result);
    setCurrentPage(1); // Reset page on search
  };

  return (
    <div className="p-4 sm:p-6 bg-[#CBDCEB] rounded-lg shadow-md">
      <h2 className="text-2xl sm:text-3xl font-poppins mb-6">Process Orders</h2>

      {/* Filter Section */}
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 mb-6">
        <div>
          <label className="block text-lg sm:text-2xl font-poppins mb-2">
            Doctor
          </label>
          <input
            type="text"
            name="doctor"
            value={filters.doctor}
            onChange={handleChange}
            className="border p-2 rounded-full w-full"
          />
        </div>

        <div>
          <label className="block text-lg sm:text-2xl font-poppins mb-2">
            From Date
          </label>
          <input
            type="date"
            name="fromDate"
            value={filters.fromDate}
            onChange={handleChange}
            className="border p-2 rounded-full w-full"
          />
        </div>

        <div>
          <label className="block text-lg sm:text-2xl font-poppins mb-2">
            To Date
          </label>
          <input
            type="date"
            name="toDate"
            value={filters.toDate}
            onChange={handleChange}
            className="border p-2 rounded-full w-full"
          />
        </div>

        <div>
          <label className="block text-lg sm:text-2xl font-poppins mb-2">
            Status
          </label>
          <select
            name="status"
            value={filters.status}
            onChange={handleChange}
            className="border p-2 rounded-full w-full"
          >
            <option value="">Select</option>
            <option value="Pending">Pending</option>
            <option value="Delivered">Delivered</option>
          </select>
        </div>

        <div className="flex items-end">
          <button
            onClick={handleSearch}
            className="bg-blue-500 text-white px-4 py-2 rounded-full hover:bg-blue-600 w-full"
          >
            Search
          </button>
        </div>
      </div>

      {/* Orders Table */}
      <div className="overflow-x-auto">
        <table
          className="w-full border-separate text-sm"
          style={{ borderSpacing: "0 12px" }}
        >
          <thead>
            <tr className="bg-[#000000C2] text-left text-white uppercase text-sm sm:text-1xl font-poppins">
              <th className="px-4 py-3">Order Status</th>
              <th className="px-4 py-3">UHD</th>
              <th className="px-4 py-3">Patient Name</th>
              <th className="px-4 py-3">Doctor Name</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Discount</th>
              <th className="px-4 py-3">Advance</th>
              <th className="px-4 py-3">Balance</th>
              <th className="px-4 py-3">Net Amount</th>
              <th className="px-4 py-3">Exp. Delivery</th>
              <th className="px-4 py-3">Patient Mobile</th>
              <th className="px-4 py-3">Order Date</th>
              <th className="px-4 py-3">Delivery Date</th>
            </tr>
          </thead>

          <tbody>
            {(() => {
              const indexOfLastItem = currentPage * itemsPerPage;
              const indexOfFirstItem = indexOfLastItem - itemsPerPage;
              const currentItems = filteredOrders.slice(
                indexOfFirstItem,
                indexOfLastItem,
              );
              const totalPages = Math.ceil(
                filteredOrders.length / itemsPerPage,
              );

              return (
                <>
                  {currentItems.map((item) => {
                    const order = item.order;
                    const patient = item.patient;
                    const doctor = item.doctor;

                    const deliveryDate =
                      order.payment_details?.deliveryDate ||
                      order.payment_details?.delivery_date ||
                      order.payment_details?.delivered_at ||
                      "";

                    return (
                      <tr
                        key={order.id}
                        className="border-b bg-[#FBBC04B8] hover:bg-gray-50 mb-2"
                      >
                        <td className="px-2 sm:px-4 py-2">
                          {order.order_status}
                        </td>
                        <td className="px-2 sm:px-4 py-2">{order.uhid}</td>
                        <td className="px-2 sm:px-4 py-2">{patient?.name}</td>
                        <td className="px-2 sm:px-4 py-2">{doctor?.name}</td>
                        <td className="px-2 sm:px-4 py-2">{order.price}</td>
                        <td className="px-2 sm:px-4 py-2">{order.discount}</td>
                        <td className="px-2 sm:px-4 py-2">{order.advance}</td>
                        <td className="px-2 sm:px-4 py-2">{order.balance}</td>
                        <td className="px-2 sm:px-4 py-2">
                          {order.net_amount}
                        </td>
                        <td className="px-2 sm:px-4 py-2">
                          {order.exp_delivery || "-"}
                        </td>
                        <td className="px-2 sm:px-4 py-2">
                          {patient?.mobile || "-"}
                        </td>
                        <td className="px-2 sm:px-4 py-2">
                          {order.created_at?.split("T")[0]}
                        </td>
                        <td className="px-2 sm:px-4 py-2">
                          {deliveryDate || "-"}
                        </td>
                      </tr>
                    );
                  })}
                  {totalPages > 1 && (
                    <tr>
                      <td colSpan={13}>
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
                          {Array.from(
                            { length: totalPages },
                            (_, i) => i + 1,
                          ).map((number) => (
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
                          ))}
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
                      </td>
                    </tr>
                  )}
                </>
              );
            })()}
          </tbody>
        </table>
      </div>
    </div>
  );
}
