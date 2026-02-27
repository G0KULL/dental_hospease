import { useState, useEffect } from "react";

export default function ProductEnquiry() {
  const [filters, setFilters] = useState({
    doctor: "",
    fromDate: "",
    toDate: "",
    status: "",
  });
  const API_BASE = import.meta.env.VITE_API_BASE;

  const [allOrders, setAllOrders] = useState([]); // original fetched data
  const [orders, setOrders] = useState([]); // filtered view
  const [suppliersMap, setSuppliersMap] = useState({});

  /** 📄 PAGINATION LOGIC */
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Fetch opticals and suppliers data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resOpticals, resSuppliers] = await Promise.all([
          fetch(`${API_BASE}/opticals`),
          fetch(`${API_BASE}/suppliers`),
        ]);

        if (!resOpticals.ok) throw new Error("Failed to fetch opticals");
        if (!resSuppliers.ok) throw new Error("Failed to fetch suppliers");

        const dataOpticals = await resOpticals.json();
        const dataSuppliers = await resSuppliers.json();

        // Build supplier id -> companyname map (fallback to 'name' if companyname missing)
        const map = {};
        dataSuppliers.forEach((s) => {
          map[s.id] = s.companyname ?? s.name ?? "N/A";
        });
        setSuppliersMap(map);

        // Normalize opticals and attach supplierName; keep qty/unit_price/amount as null (dummy)
        const normalized = dataOpticals
          .map((item) => {
            return {
              ...item,
              supplierName: map[item.supplier_id] || "N/A",
              // show actual qty/unit_price/amount if you have them; user requested dummy/null display:
              qty: item.qty ?? null,
              unit_price: item.unit_price ?? null,
              amount: item.amount ?? null,
            };
          })
          .sort((a, b) => (b.id || 0) - (a.id || 0));

        setAllOrders(normalized);
        setOrders(normalized);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
  }, []);

  const handleChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  // compute status for a row: if qty > 0 -> "Instock", else "Out of stock"
  const computeStatus = (order) => {
    if (order.qty == null) return "Out of stock";
    // coerce numeric-like strings
    const q = Number(order.qty);
    return !isNaN(q) && q > 0 ? "Instock" : "Out of stock";
  };

  const handleSearch = () => {
    // always filter from the original allOrders (do not mutate source)
    let filtered = [...allOrders];

    // Doctor filter - searching against item name (you used 'doctor' input earlier)
    if (filters.doctor) {
      const text = filters.doctor.trim().toLowerCase();
      filtered = filtered.filter(
        (o) =>
          (o.name && o.name.toString().toLowerCase().includes(text)) ||
          (o.brand && o.brand.toString().toLowerCase().includes(text)),
      );
    }

    // Date filtering: only apply if the row has a date field (created_at or delete_date)
    if (filters.fromDate) {
      const from = new Date(filters.fromDate);
      filtered = filtered.filter((o) => {
        const d = o.created_at ? new Date(o.created_at) : null;
        return d ? d >= from : false;
      });
    }
    if (filters.toDate) {
      const to = new Date(filters.toDate);
      filtered = filtered.filter((o) => {
        const d = o.created_at ? new Date(o.created_at) : null;
        return d ? d <= to : false;
      });
    }

    // Status filter: compare against computed status
    if (filters.status) {
      filtered = filtered.filter((o) => computeStatus(o) === filters.status);
    }

    // Sort by ID descending
    filtered.sort((a, b) => (b.id || 0) - (a.id || 0));

    setOrders(filtered);
    setCurrentPage(1); // Reset page on search
  };

  return (
    <div className="p-4 sm:p-6 bg-[#CBDCEB] rounded-lg shadow-md">
      <h2 className="text-2xl sm:text-3xl font-poppins mb-6">
        Product Enquiry
      </h2>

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
            <option value="Instock">Instock</option>
            <option value="Out of stock">Out of stock</option>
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
              <th className="px-2 sm:px-4 py-3">Sl. No</th>
              <th className="px-2 sm:px-4 py-3">Item</th>
              <th className="px-2 sm:px-4 py-3">Brand</th>
              <th className="px-2 sm:px-4 py-3">Supplier</th>
              <th className="px-2 sm:px-4 py-3">Size / Spec</th>
              <th className="px-2 sm:px-4 py-3">Qty</th>
              <th className="px-2 sm:px-4 py-3">Unit Price (₹)</th>
              <th className="px-2 sm:px-4 py-3">Amount (₹)</th>
              <th className="px-2 sm:px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {(() => {
              const indexOfLastItem = currentPage * itemsPerPage;
              const indexOfFirstItem = indexOfLastItem - itemsPerPage;
              const currentItems = orders.slice(
                indexOfFirstItem,
                indexOfLastItem,
              );
              const totalPages = Math.ceil(orders.length / itemsPerPage);

              return (
                <>
                  {currentItems.map((order, index) => (
                    <tr
                      key={order.id ?? index}
                      className="border-b bg-[#FBBC04B8] hover:bg-gray-50 mb-2"
                    >
                      <td className="px-2 sm:px-4 py-2">
                        {indexOfFirstItem + index + 1}
                      </td>
                      <td className="px-2 sm:px-4 py-2">{order.name}</td>
                      <td className="px-2 sm:px-4 py-2">{order.brand}</td>
                      {/* display companyname (from suppliers table) */}
                      <td className="px-2 sm:px-4 py-2">
                        {order.supplierName ??
                          suppliersMap[order.supplier_id] ??
                          order.supplier_id}
                      </td>
                      <td className="px-2 sm:px-4 py-2">
                        {order.size_spec || "N/A"}
                      </td>
                      <td className="px-2 sm:px-4 py-2">{order.qty ?? "-"}</td>
                      <td className="px-2 sm:px-4 py-2">
                        {order.unit_price ?? "-"}
                      </td>
                      <td className="px-2 sm:px-4 py-2">
                        {order.amount ?? "-"}
                      </td>
                      <td className="px-2 sm:px-4 py-2">
                        {computeStatus(order)}
                      </td>
                    </tr>
                  ))}
                  {totalPages > 1 && (
                    <tr>
                      <td colSpan={9}>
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
