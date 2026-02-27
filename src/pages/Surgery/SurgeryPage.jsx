import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Pencil, Trash2, Plus, Eye } from "lucide-react";
import Navbar2 from "../../components/Navbar2";
import Swal from "sweetalert2";

const SurgeryTable = () => {
  const navigate = useNavigate();
  const API_BASE = import.meta.env.VITE_API_BASE;
  const [surgeries, setSurgeries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  /** 📄 PAGINATION LOGIC */
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const fetchSurgeries = async () => {
    try {
      const response = await fetch(`${API_BASE}/surgeries/`);
      const data = await response.json();
      setSurgeries(data);
    } catch (error) {
      console.error("Error fetching procedures:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSurgeries();
  }, []);

  // Delete function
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
      try {
        const res = await fetch(`${API_BASE}/surgeries/${id}`, {
          method: "DELETE",
        });
        if (!res.ok) throw new Error("Failed to delete procedure");

        setSurgeries(surgeries.filter((surgery) => surgery.id !== id));
        Swal.fire("Deleted!", "Procedure has been deleted.", "success");
      } catch (err) {
        console.error(err);
        Swal.fire("Error", "Error deleting procedure", "error");
      }
    }
  };

  // View function
  const handleView = (surgery) =>
    navigate("/add-surgery", { state: { mode: "view", surgery } });

  // Edit function
  const handleEdit = (surgery) => {
    navigate("/add-surgery", { state: { mode: "edit", surgery } });
  };

  // Toggle status function
  const toggleStatus = (id) => {
    setSurgeries((prev) =>
      prev.map((surgery) =>
        surgery.id === id ? { ...surgery, status: !surgery.status } : surgery,
      ),
    );
  };

  const filteredSurgeries = useMemo(() => {
    const q = search.toLowerCase();
    return surgeries
      .filter((surgery) =>
        [surgery.id, surgery.name, surgery.singleEye, surgery.bothEye]
          .filter(Boolean)
          .some((field) => field.toString().toLowerCase().includes(q)),
      )
      .sort((a, b) => (b.id || 0) - (a.id || 0));
  }, [surgeries, search]);

  return (
    <div>
      <Navbar2 />
      <div className="responsive-container mt-6 sm:mt-8">
        {/* Header with Add Button */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
            Procedure Table
          </h1>
          <button
            onClick={() => navigate("/add-surgery")}
            className="w-full sm:w-auto bg-[#7E4363] text-white text-lg px-6 py-3 sm:px-10 sm:py-4 rounded-lg shadow-md hover:bg-[#9b5778] transition duration-300"
          >
            + Add Procedure
          </button>
        </div>

        {/* Search */}
        <div className="flex gap-4 mb-6">
          <input
            type="text"
            placeholder="Search procedures..."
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
            style={{ minWidth: "900px", borderSpacing: "0" }}
          >
            <thead className="bg-[#7E4363] text-white uppercase tracking-wider text-sm font-semibold">
              <tr>
                <th className="px-6 py-5 text-left">Procedure ID</th>
                <th className="px-6 py-5 text-left">Procedure Name</th>
                <th className="px-6 py-5 text-left">Single Eye Amt</th>
                <th className="px-6 py-5 text-left">Both Eye Amt</th>
                <th className="px-6 py-5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="text-gray-700">
              {(() => {
                const indexOfLastItem = currentPage * itemsPerPage;
                const indexOfFirstItem = indexOfLastItem - itemsPerPage;
                const currentItems = filteredSurgeries.slice(
                  indexOfFirstItem,
                  indexOfLastItem,
                );
                const totalPages = Math.ceil(
                  filteredSurgeries.length / itemsPerPage,
                );

                if (filteredSurgeries.length === 0 && !loading) {
                  return (
                    <tr>
                      <td
                        colSpan="5"
                        className="text-center py-10 text-gray-500"
                      >
                        No procedures found.
                      </td>
                    </tr>
                  );
                }

                return (
                  <>
                    {currentItems.map((surgery, index) => (
                      <tr
                        key={surgery.id}
                        className={`border-b transition duration-200 ${
                          index % 2 === 0 ? "bg-gray-50" : "bg-white"
                        } hover:bg-gray-100`}
                      >
                        <td className="px-6 py-4">{surgery.id}</td>
                        <td className="px-6 py-4 font-medium">
                          {surgery.name}
                        </td>
                        <td className="px-6 py-4">{surgery.singleEye}</td>
                        <td className="px-6 py-4">{surgery.bothEye}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-4 whitespace-nowrap flex-nowrap">
                            <button
                              className="text-blue-500 hover:text-blue-700 transition-colors"
                              onClick={() => handleView(surgery)}
                              title="View"
                            >
                              <Eye size={20} />
                            </button>
                            <button
                              onClick={() => handleEdit(surgery)}
                              className="text-yellow-500 hover:text-yellow-700 transition-colors"
                              title="Edit"
                            >
                              <Pencil size={20} />
                            </button>
                            <button
                              onClick={() => handleDelete(surgery.id)}
                              className="text-red-600 hover:text-red-800 transition-colors"
                              title="Delete"
                            >
                              <Trash2 size={20} />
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
          const totalPages = Math.ceil(filteredSurgeries.length / itemsPerPage);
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

export default SurgeryTable;
