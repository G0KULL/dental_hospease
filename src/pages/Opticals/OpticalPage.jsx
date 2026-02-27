import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Pencil, Trash2, Plus, Eye } from "lucide-react";
import axios from "axios";
import Navbar2 from "../../components/Navbar2";
import Swal from "sweetalert2";

export default function OpticalPage() {
  const navigate = useNavigate();
  const [opticals, setOpticals] = useState([]);
  const [search, setSearch] = useState("");
  const API_BASE = import.meta.env.VITE_API_BASE;

  /** 📄 PAGINATION LOGIC */
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchOpticals();
  }, []);

  const fetchOpticals = async () => {
    const res = await axios.get(`${API_BASE}/opticals`);
    setOpticals(res.data);
  };

  const handleDelete = async (id) => {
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
          await axios.delete(`${API_BASE}/opticals/${id}`);
          fetchOpticals(); // This will only fetch non-deleted items
          Swal.fire("Deleted!", "Your file has been deleted.", "success");
        } catch (error) {
          Swal.fire("Error", "Failed to delete item", "error");
        }
      }
    });
  };
  const handleView = (item) => {
    navigate("/AddOpticals", { state: { medicine: item, viewOnly: true } });
  };

  const handleEdit = (item) => {
    navigate("/AddOpticals", { state: { medicine: item } });
  };

  const filteredOpticals = useMemo(() => {
    const q = search.toLowerCase();
    return opticals
      .filter((optical) =>
        [optical.id, optical.name, optical.category]
          .filter(Boolean)
          .some((field) => field.toString().toLowerCase().includes(q)),
      )
      .sort((a, b) => (b.id || 0) - (a.id || 0));
  }, [opticals, search]);

  return (
    <div>
      <Navbar2 />
      <div className="responsive-container mt-6 sm:mt-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
            Opticals List
          </h1>
          <button
            onClick={() => navigate("/AddOpticals")}
            className="w-full sm:w-auto bg-[#7E4363] text-white text-lg px-6 py-3 sm:px-10 sm:py-4 rounded-lg shadow-md hover:bg-[#9b5778] transition duration-300 flex items-center justify-center gap-2"
          >
            <Plus size={20} /> Add Opticals
          </button>
        </div>

        {/* Search Bar */}
        <div className="flex gap-4 mb-6">
          <input
            type="text"
            placeholder="Search opticals..."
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
                <th className="px-6 py-5 text-left">ID</th>
                <th className="px-6 py-5 text-left">Item Name</th>
                <th className="px-6 py-5 text-left">Category</th>
                <th className="px-6 py-5 text-left">Brand</th>
                <th className="px-6 py-5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="text-gray-700">
              {(() => {
                const indexOfLastItem = currentPage * itemsPerPage;
                const indexOfFirstItem = indexOfLastItem - itemsPerPage;
                const currentItems = filteredOpticals.slice(
                  indexOfFirstItem,
                  indexOfLastItem,
                );
                const totalPages = Math.ceil(
                  filteredOpticals.length / itemsPerPage,
                );

                if (filteredOpticals.length === 0) {
                  return (
                    <tr>
                      <td
                        colSpan="5"
                        className="text-center py-10 text-gray-500"
                      >
                        No Items found
                      </td>
                    </tr>
                  );
                }

                return (
                  <>
                    {currentItems.map((optical, index) => (
                      <tr
                        key={optical.id}
                        className={`border-b transition duration-200 ${
                          index % 2 === 0 ? "bg-gray-50" : "bg-white"
                        } hover:bg-gray-100`}
                      >
                        <td className="px-6 py-4">{optical.id}</td>
                        <td className="px-6 py-4 font-medium">
                          {optical.name}
                        </td>
                        <td className="px-6 py-4">{optical.category}</td>
                        <td className="px-6 py-4">{optical.brand}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-4 whitespace-nowrap flex-nowrap">
                            <button
                              onClick={() => handleView(optical)}
                              className="text-blue-500 hover:text-blue-700 transition-colors"
                              title="View"
                            >
                              <Eye size={20} />
                            </button>
                            <button
                              onClick={() => handleEdit(optical)}
                              className="text-yellow-500 hover:text-yellow-700 transition-colors"
                              title="Edit"
                            >
                              <Pencil size={20} />
                            </button>
                            <button
                              onClick={() => handleDelete(optical.id)}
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
          const totalPages = Math.ceil(filteredOpticals.length / itemsPerPage);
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
