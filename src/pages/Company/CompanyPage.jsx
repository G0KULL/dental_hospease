import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { FaEdit, FaTrashAlt, FaEye } from "react-icons/fa";
import Navbar2 from "../../components/Navbar2";
import Swal from "sweetalert2";

const Company = () => {
  const navigate = useNavigate();
  const API_BASE = import.meta.env.VITE_API_BASE;
  const [companies, setCompanies] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch(`${API_BASE}/companies/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Failed to fetch companies: ${errorText}`);
      }

      const data = await res.json();

      if (Array.isArray(data)) {
        setCompanies(data);
      } else {
        console.error("❌ Unexpected data format:", data);
        setCompanies([]); // prevent `.map` crash
      }
    } catch (err) {
      console.error("❌ Error fetching companies:", err);
      Swal.fire("Error", "Failed to fetch companies", "error");
    }
  };

  const handleView = (company) => {
    navigate("/add-company", { state: { company, viewOnly: true } });
  };

  const handleEdit = (company) =>
    navigate("/add-company", { state: { company } });

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "This will permanently delete the company.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    });

    if (!result.isConfirmed) return;

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/companies/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error("Failed to delete company");

      Swal.fire("Deleted!", "Company has been deleted.", "success");
      fetchCompanies(); // Refresh list
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Failed to delete company", "error");
    }
  };

  const toggleActive = async (company) => {
    const newStatus = company.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    // Optimistic UI update
    setCompanies((prev) =>
      prev.map((c) => (c.id === company.id ? { ...c, status: newStatus } : c)),
    );

    try {
      const res = await fetch(`${API_BASE}/companies/${company.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ ...company, status: newStatus }),
      });

      if (!res.ok) throw new Error("Failed to update");
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Failed to update status", "error");
      // revert UI if backend failed
      setCompanies((prev) =>
        prev.map((c) =>
          c.id === company.id ? { ...c, status: company.status } : c,
        ),
      );
    }
  };

  /** 🔎 SEARCH LOGIC */
  const filteredCompanies = useMemo(() => {
    if (!search.trim()) return companies;

    const q = search.toLowerCase();

    return companies.filter((c) =>
      [c.id, c.name, c.website, c.phone, c.status]
        .filter(Boolean)
        .some((field) => field.toString().toLowerCase().includes(q)),
    );
  }, [companies, search]);

  /** 📄 PAGINATION LOGIC */
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Reset page when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredCompanies.slice(
    indexOfFirstItem,
    indexOfLastItem,
  );
  const totalPages = Math.ceil(filteredCompanies.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  return (
    <div>
      <Navbar2 />
      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Companies</h1>
          <button
            onClick={() => navigate("/add-company")}
            className="bg-[#7E4363] text-white text-xl px-4 py-4 rounded-lg hover:bg-[#9b5778]"
          >
            + Add Company
          </button>
        </div>

        {/* Search */}
        <div className="flex gap-4 mb-6">
          <input
            type="text"
            placeholder="Search by ID, Name, Website, Phone, status..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="p-2 rounded-full w-1/2 border border-gray-300"
          />
        </div>

        <div className="overflow-x-auto rounded-xl shadow-sm border border-gray-100 bg-white mb-8">
          <table
            className="w-full text-left border-separate"
            style={{ minWidth: "800px", borderSpacing: "0" }}
          >
            <thead className="bg-[#7E4363] text-white uppercase tracking-wider text-sm font-semibold">
              <tr>
                <th className="px-6 py-5">ID</th>
                <th className="px-6 py-5">Name</th>
                <th className="px-6 py-5">Website</th>
                <th className="px-6 py-5">Phone</th>
                <th className="px-6 py-5">Status</th>
                <th className="px-6 py-5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="text-gray-700">
              {currentItems.length > 0 ? (
                currentItems.map((c) => (
                  <tr
                    key={c.id}
                    className="border-b transition duration-200 hover:bg-gray-50"
                  >
                    <td className="px-6 py-4">{c.id}</td>
                    <td className="px-6 py-4 font-medium">{c.name}</td>
                    <td className="px-6 py-4">{c.website || "-"}</td>
                    <td className="px-6 py-4">{c.phone}</td>
                    <td className="px-6 py-4">
                      <label className="inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          checked={c.status === "ACTIVE"}
                          onChange={() => toggleActive(c)}
                        />
                        <div className="relative w-11 h-6 bg-gray-200 rounded-full peer-checked:bg-[#7E4363] after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:h-5 after:w-5 after:bg-white after:rounded-full peer-checked:after:translate-x-full after:transition-all"></div>
                        <span className="ml-2 text-sm">
                          {c.status === "ACTIVE" ? "Active" : "Inactive"}
                        </span>
                      </label>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-4 whitespace-nowrap flex-nowrap">
                        <button
                          className="text-blue-600 hover:text-blue-800 transition-colors"
                          onClick={() => handleView(c)}
                          title="View"
                        >
                          <FaEye size={18} />
                        </button>
                        <button
                          className="text-yellow-500 hover:text-yellow-700 transition-colors"
                          onClick={() => handleEdit(c)}
                          title="Edit"
                        >
                          <FaEdit size={18} />
                        </button>
                        <button
                          className="text-red-600 hover:text-red-800 transition-colors"
                          onClick={() => handleDelete(c.id)}
                          title="Delete"
                        >
                          <FaTrashAlt size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="text-center py-6">
                    No companies found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mb-8">
            <button
              onClick={() => paginate(currentPage - 1)}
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
                  onClick={() => paginate(number)}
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
              onClick={() => paginate(currentPage + 1)}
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
        )}
      </div>
    </div>
  );
};

export default Company;
