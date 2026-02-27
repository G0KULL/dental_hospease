// src/components/DoctorManagement.jsx
import React, { useEffect, useState, useMemo } from "react";
import { FaEye, FaEdit, FaTrash } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import Navbar2 from "../../components/Navbar2";
import Swal from "sweetalert2";

export default function DoctorManagement() {
  const navigate = useNavigate();
  const API_BASE = import.meta.env.VITE_API_BASE;
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  /** 📄 PAGINATION LOGIC */
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // ✅ Fetch doctors from FastAPI with token authentication
  const fetchDoctors = async () => {
    setLoading(true);
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(`${API_BASE}/doctors/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error("Failed to fetch doctors");

      const data = await response.json();
      setDoctors(data); // Backend should filter by company automatically
    } catch (err) {
      console.error("Error fetching doctors:", err);
      Swal.fire(
        "Error",
        "❌ Failed to fetch doctors. Check login token.",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  // ✅ Toggle active status
  const toggleActive = async (doctor) => {
    const token = localStorage.getItem("token");
    const newStatus = !doctor.is_active;

    // Optimistic update
    setDoctors((prev) =>
      prev.map((d) =>
        d.id === doctor.id ? { ...d, is_active: newStatus } : d,
      ),
    );

    try {
      // ✅ ONLY send the field we are toggling (partial update)
      const payload = { is_active: newStatus };

      const res = await fetch(`${API_BASE}/doctors/${doctor.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Update failed");

      // Success Toast
      const Toast = Swal.mixin({
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true,
      });
      Toast.fire({
        icon: "success",
        title: `Doctor marked as ${newStatus ? "Active" : "Inactive"}`,
      });
    } catch (err) {
      console.error("Error updating status:", err);
      Swal.fire("Error", "Failed to update status", "error");
      // Revert on error
      setDoctors((prev) =>
        prev.map((d) =>
          d.id === doctor.id ? { ...d, is_active: doctor.is_active } : d,
        ),
      );
    }
  };

  // ✅ Delete doctor
  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "Do you really want to delete this doctor?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    });
    if (!result.isConfirmed) return;

    const token = localStorage.getItem("token");

    try {
      const res = await fetch(`${API_BASE}/doctors/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error("Delete failed");
      Swal.fire("Success", "✅ Doctor deleted successfully!", "success");
      setDoctors((prev) => prev.filter((d) => d.id !== id));
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Failed to delete doctor", "error");
    }
  };

  /** 🔎 SEARCH LOGIC */
  const filteredDoctors = useMemo(() => {
    if (!search.trim()) return doctors;

    const q = search.toLowerCase();

    return doctors
      .filter((u) =>
        [u.id, u.name, u.specialization, u.company_name]
          .filter(Boolean)
          .some((field) => field.toString().toLowerCase().includes(q)),
      )
      .sort((a, b) => (b.id || 0) - (a.id || 0));
  }, [doctors, search]);

  if (loading) return <p className="text-center py-10">Loading doctors...</p>;

  return (
    <div>
      <Navbar2 />
      <div className="responsive-container mt-6 sm:mt-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
            Doctors
          </h1>
          <button
            onClick={() => navigate("/doctors/add")}
            className="w-full sm:w-auto bg-[#7E4363] text-white text-lg px-6 py-3 sm:px-10 sm:py-4 rounded-lg shadow-md hover:bg-[#9b5778] transition duration-300"
          >
            Add New Doctor
          </button>
        </div>

        {/* Search */}
        <div className="flex gap-4 mb-6">
          <input
            type="text"
            placeholder="Search doctors..."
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
            style={{ minWidth: "1100px", borderSpacing: "0" }}
          >
            <thead className="bg-[#7E4363] text-white uppercase tracking-wider text-sm font-semibold">
              <tr>
                <th className="px-6 py-5 text-left">ID</th>
                <th className="px-6 py-5 text-left">Name</th>
                <th className="px-6 py-5 text-left">Company</th>
                <th className="px-6 py-5 text-left">Department</th>
                <th className="px-6 py-5 text-left">Phone</th>
                <th className="px-6 py-5 text-center">Active Status</th>
                <th className="px-6 py-5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="text-gray-700">
              {(() => {
                const indexOfLastItem = currentPage * itemsPerPage;
                const indexOfFirstItem = indexOfLastItem - itemsPerPage;
                const currentItems = filteredDoctors.slice(
                  indexOfFirstItem,
                  indexOfLastItem,
                );
                const totalPages = Math.ceil(
                  filteredDoctors.length / itemsPerPage,
                );

                if (filteredDoctors.length === 0) {
                  return (
                    <tr>
                      <td
                        colSpan="7"
                        className="text-center py-10 text-gray-500"
                      >
                        No doctors found.
                      </td>
                    </tr>
                  );
                }

                return (
                  <>
                    {currentItems.map((doc, index) => (
                      <tr
                        key={doc.id}
                        className={`border-b transition duration-200 ${
                          index % 2 === 0 ? "bg-gray-50" : "bg-white"
                        } hover:bg-gray-100`}
                      >
                        <td className="px-6 py-4">{doc.id}</td>
                        <td className="px-6 py-4 font-medium">
                          {doc.user?.name || doc.name}
                        </td>
                        <td className="px-6 py-4">
                          {doc.company?.name || "N/A"}
                        </td>
                        <td className="px-6 py-4">
                          {doc.specialization || "N/A"}
                        </td>
                        <td className="px-6 py-4">
                          {doc.user?.phone || doc.phone}
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex justify-center">
                            <label className="inline-flex items-center cursor-pointer">
                              <input
                                type="checkbox"
                                className="sr-only peer"
                                checked={doc.is_active}
                                onChange={() => toggleActive(doc)}
                              />
                              <div className="relative w-11 h-6 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#7E4363]"></div>
                              <span className="ml-2 text-sm font-medium text-gray-700">
                                {doc.is_active ? "Active" : "Inactive"}
                              </span>
                            </label>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-3 whitespace-nowrap flex-nowrap">
                            <button
                              className="text-blue-500 hover:text-blue-700 transition-colors"
                              onClick={() =>
                                navigate(`/doctors/view/${doc.id}`)
                              }
                              title="View"
                            >
                              <FaEye size={20} />
                            </button>
                            <button
                              className="text-yellow-500 hover:text-yellow-700 transition-colors"
                              onClick={() =>
                                navigate(`/doctors/edit/${doc.id}`)
                              }
                              title="Edit"
                            >
                              <FaEdit size={20} />
                            </button>
                            <button
                              className="text-red-600 hover:text-red-800 transition-colors"
                              onClick={() => handleDelete(doc.id)}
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
          const totalPages = Math.ceil(filteredDoctors.length / itemsPerPage);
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
