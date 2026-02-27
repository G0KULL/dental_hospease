import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { FaEye, FaEdit, FaTrashAlt } from "react-icons/fa";
import Navbar2 from "../../components/Navbar2";
import Swal from "sweetalert2";
const SupplierTable = () => {
  const API_BASE = import.meta.env.VITE_API_BASE;
  const navigate = useNavigate();
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");

  /** 📄 PAGINATION LOGIC */
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const fetchSuppliers = async () => {
    try {
      const response = await fetch(`${API_BASE}/suppliers/`);
      const data = await response.json();
      setSuppliers(data);
    } catch (error) {
      console.error("Error fetching suppliers:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  // Toggle status function
  const toggleStatus = (id) => {
    setSuppliers((prev) =>
      prev.map((supplier) =>
        supplier.id === id
          ? { ...supplier, status: !supplier.status }
          : supplier,
      ),
    );
  };

  const handleEdit = (supplier) =>
    navigate("/AddSupplier", { state: { supplier, mode: "edit" } });
  const handleView = (supplier) =>
    navigate("/AddSupplier", { state: { supplier, mode: "view" } });

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    });

    if (result.isConfirmed) {
      const token = localStorage.getItem("token");
      try {
        const res = await fetch(`${API_BASE}/suppliers/${id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Failed to delete Supplier");
        setSuppliers((prev) => prev.filter((o) => o.id !== id));
        Swal.fire("Deleted!", "Supplier deleted successfully", "success");
      } catch (err) {
        Swal.fire("Error", err.message, "error");
      }
    }
  };

  /** 🔎 SEARCH LOGIC */
  const filteredSuppliers = useMemo(() => {
    if (!search.trim()) return suppliers;

    const q = search.toLowerCase();

    return suppliers
      .filter((u) =>
        [u.id, u.companyname, u.contactPerson, u.phone, u.email, u.address]
          .filter(Boolean)
          .some((field) => field.toString().toLowerCase().includes(q)),
      )
      .sort((a, b) => (b.id || 0) - (a.id || 0));
  }, [suppliers, search]);

  return (
    <div>
      <Navbar2 />
      <div className="responsive-container mt-6 sm:mt-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
            Suppliers
          </h1>
          <button
            onClick={() => navigate("/AddSupplier")}
            className="w-full sm:w-auto bg-[#7E4363] text-white text-lg px-6 py-3 sm:px-10 sm:py-4 rounded-lg shadow-md hover:bg-[#9b5778] transition duration-300"
          >
            + Add Supplier
          </button>
        </div>

        {/* Search */}
        <div className="flex gap-4 mb-6">
          <input
            type="text"
            placeholder="Search suppliers..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1); // Reset page on search
            }}
            className="p-3 rounded-full w-full sm:w-1/2 lg:w-1/3 border border-gray-300 focus:ring-2 focus:ring-[#7E4363]/20 outline-none transition-all"
          />
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 mb-8 overflow-x-auto">
          <table
            className="w-full border-separate"
            style={{ minWidth: "1200px", borderSpacing: "0" }}
          >
            <thead className="bg-[#7E4363] text-white uppercase tracking-wider text-sm font-semibold">
              <tr>
                <th className="px-6 py-5 text-left">Supplier ID</th>
                <th className="px-6 py-5 text-left">Company Name</th>
                <th className="px-6 py-5 text-left">Contact Person</th>
                <th className="px-6 py-5 text-left">Phone</th>
                <th className="px-6 py-5 text-left">Email</th>
                <th className="px-6 py-5 text-left">Address</th>
                <th className="px-6 py-5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="text-gray-700">
              {(() => {
                const indexOfLastItem = currentPage * itemsPerPage;
                const indexOfFirstItem = indexOfLastItem - itemsPerPage;
                const currentItems = filteredSuppliers.slice(
                  indexOfFirstItem,
                  indexOfLastItem,
                );
                const totalPages = Math.ceil(
                  filteredSuppliers.length / itemsPerPage,
                );

                if (filteredSuppliers.length === 0) {
                  return (
                    <tr>
                      <td
                        colSpan="7"
                        className="text-center py-10 text-gray-500"
                      >
                        No suppliers found.
                      </td>
                    </tr>
                  );
                }

                return (
                  <>
                    {currentItems.map((supplier, index) => (
                      <tr
                        key={supplier.id}
                        className={`border-b transition duration-200 ${
                          index % 2 === 0 ? "bg-gray-50" : "bg-white"
                        } hover:bg-gray-100`}
                      >
                        <td className="px-6 py-4">{supplier.id}</td>
                        <td className="px-6 py-4 font-medium">
                          {supplier.companyname}
                        </td>
                        <td className="px-6 py-4">{supplier.contactPerson}</td>
                        <td className="px-6 py-4">{supplier.phone}</td>
                        <td className="px-6 py-4">{supplier.email}</td>
                        <td className="px-6 py-4">{supplier.address}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-4 whitespace-nowrap flex-nowrap">
                            <button
                              className="text-blue-500 hover:text-blue-700 transition-colors"
                              onClick={() => handleView(supplier)}
                              title="View"
                            >
                              <FaEye size={20} />
                            </button>
                            <button
                              className="text-green-500 hover:text-green-700 transition-colors"
                              onClick={() => handleEdit(supplier)}
                              title="Edit"
                            >
                              <FaEdit size={20} />
                            </button>
                            <button
                              className="text-red-600 hover:text-red-800 transition-colors"
                              onClick={() => handleDelete(supplier.id)}
                              title="Delete"
                            >
                              <FaTrashAlt size={20} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </>
                );
              })()}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {(() => {
          const totalPages = Math.ceil(filteredSuppliers.length / itemsPerPage);
          if (totalPages <= 1) return null;

          return (
            <div className="flex justify-center items-center gap-2 mb-8">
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
      </div>
    </div>
  );
};

export default SupplierTable;
