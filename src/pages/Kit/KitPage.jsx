import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { FaEdit, FaTrash, FaEye } from "react-icons/fa";
import Navbar2 from "../../components/Navbar2";
import Swal from "sweetalert2";

export default function MedicineKitTable() {
  const navigate = useNavigate();
  const API_BASE = import.meta.env.VITE_API_BASE;
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  /** 📄 PAGINATION LOGIC */
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const filteredRows = useMemo(() => {
    const q = search.toLowerCase();
    return rows
      .filter((kit) =>
        [kit.id, kit.kitName, kit.reason]
          .filter(Boolean)
          .some((field) => field.toString().toLowerCase().includes(q)),
      )
      .sort((a, b) => (b.id || 0) - (a.id || 0));
  }, [rows, search]);

  // ✅ Fetch kits from backend
  useEffect(() => {
    const fetchKits = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_BASE}/kits`, {
          headers: {
            Authorization: token ? `Bearer ${token}` : "",
          },
        });
        if (!res.ok) {
          throw new Error(`Failed to fetch kits: ${res.status}`);
        }
        const data = await res.json();

        // Optional: calculate total medicine quantity for display
        const processed = data.map((kit) => ({
          ...kit,
          quantity: kit.medicines
            ? kit.medicines.reduce(
                (sum, m) => sum + Number(m.medQuantity || 0),
                0,
              )
            : 0,
        }));

        setRows(processed);
      } catch (error) {
        console.error("Error fetching kits:", error);
        Swal.fire("Error", "Failed to fetch kits.", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchKits();
  }, []);

  const handleEdit = (kitId) => {
    navigate(`/addkit`, { state: { mode: "edit", kitId } });
  };

  const handleView = (kitId) => {
    navigate(`/addkit`, { state: { mode: "view", kitId } });
  };

  const handleDelete = async (kitId) => {
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const token = localStorage.getItem("token");
          const res = await fetch(`${API_BASE}/kits/${kitId}`, {
            method: "DELETE",
            headers: {
              Authorization: token ? `Bearer ${token}` : "",
            },
          });

          if (!res.ok) {
            const errText = await res.text();
            throw new Error(`Delete failed: ${errText}`);
          }

          Swal.fire("Deleted!", "Kit deleted successfully!", "success");
          setRows((prev) => prev.filter((kit) => kit.id !== kitId));
        } catch (err) {
          console.error("Delete error:", err);
          Swal.fire("Error", "Failed to delete kit: " + err.message, "error");
        }
      }
    });
  };

  const handleAddKit = () => {
    navigate("/addkit");
  };

  if (loading) return <div className="p-6 text-xl">Loading kits...</div>;

  return (
    <div>
      <Navbar2 />
      <div className="responsive-container mt-6 sm:mt-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
            Medicine Kit Details
          </h1>
          <button
            onClick={handleAddKit}
            className="w-full sm:w-auto bg-[#7E4363] text-white text-lg px-6 py-3 sm:px-10 sm:py-4 rounded-lg shadow-md hover:bg-[#9b5778] transition duration-300"
          >
            + Add Kit
          </button>
        </div>

        {/* Search */}
        <div className="flex gap-4 mb-6">
          <input
            type="text"
            placeholder="Search kits..."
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
            style={{ minWidth: "800px", borderSpacing: "0" }}
          >
            <thead className="bg-[#7E4363] text-white uppercase tracking-wider text-sm font-semibold">
              <tr>
                <th className="px-6 py-5 text-left">Kit ID</th>
                <th className="px-6 py-5 text-left">Kit Name</th>
                <th className="px-6 py-5 text-left">Reason</th>
                <th className="px-6 py-5 text-left">Quantity</th>
                <th className="px-6 py-5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="text-gray-700">
              {(() => {
                const indexOfLastItem = currentPage * itemsPerPage;
                const indexOfFirstItem = indexOfLastItem - itemsPerPage;
                const currentItems = filteredRows.slice(
                  indexOfFirstItem,
                  indexOfLastItem,
                );
                const totalPages = Math.ceil(
                  filteredRows.length / itemsPerPage,
                );

                if (filteredRows.length === 0) {
                  return (
                    <tr>
                      <td
                        colSpan="5"
                        className="text-center py-10 text-gray-500"
                      >
                        No kits found.
                      </td>
                    </tr>
                  );
                }

                return (
                  <>
                    {currentItems.map((row, index) => (
                      <tr
                        key={row.id}
                        className={`border-b transition duration-200 ${
                          index % 2 === 0 ? "bg-gray-50" : "bg-white"
                        } hover:bg-gray-100`}
                      >
                        <td className="px-6 py-4">{row.id}</td>
                        <td className="px-6 py-4 font-medium">{row.kitName}</td>
                        <td className="px-6 py-4">{row.reason}</td>
                        <td className="px-6 py-4">{row.quantity}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-4 whitespace-nowrap flex-nowrap">
                            <button
                              onClick={() => handleView(row.id)}
                              className="text-blue-500 hover:text-blue-700 transition-colors"
                              title="View"
                            >
                              <FaEye size={20} />
                            </button>
                            <button
                              onClick={() => handleEdit(row.id)}
                              className="text-yellow-500 hover:text-yellow-700 transition-colors"
                              title="Edit"
                            >
                              <FaEdit size={20} />
                            </button>
                            <button
                              onClick={() => handleDelete(row.id)}
                              className="text-red-600 hover:text-red-800 transition-colors"
                              title="Delete"
                            >
                              <FaTrash size={20} />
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
          const totalPages = Math.ceil(filteredRows.length / itemsPerPage);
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
}
