import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { FaEye, FaEdit, FaTrashAlt } from "react-icons/fa";
import Swal from "sweetalert2";

export default function Patients() {
  const navigate = useNavigate();
  const API_BASE = import.meta.env.VITE_API_BASE;
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const token = localStorage.getItem("token");

  const [search, setSearch] = useState("");

  // Fetch patients
  useEffect(() => {
    const fetchPatients = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE}/patients/`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!res.ok) throw new Error("Failed to fetch patients");
        const data = await res.json();
        setPatients(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchPatients();
  }, []);

  const handleEdit = (patient) =>
    navigate("/add-patient", { state: { patient, mode: "edit" } });
  const handleView = (patient) =>
    navigate("/add-patient", { state: { patient, mode: "view" } });

  // const handleDelete = async (id) => {
  //   const result = await Swal.fire({
  //     title: "Are you sure?",
  //     text: "You won't be able to revert this!",
  //     icon: "warning",
  //     showCancelButton: true,
  //     confirmButtonColor: "#3085d6",
  //     cancelButtonColor: "#d33",
  //     confirmButtonText: "Yes, delete it!",
  //   });
  //   if (!result.isConfirmed) return;

  //   try {
  //     const res = await fetch(`${API_BASE}/patients/${id}`, {
  //       method: "DELETE",
  //       headers: {
  //         Authorization: `Bearer ${token}`,
  //         "Content-Type": "application/json",
  //       },
  //     });

  //     if (!res.ok) throw new Error("Failed to delete patient");
  //     setPatients(patients.filter((p) => p.id !== id));
  //     Swal.fire("Success", "Patient deleted successfully", "success");
  //   } catch (err) {
  //     Swal.fire("Error", err.message, "error");
  //   }
  // };

  /** 🔎 SEARCH LOGIC */
  const filteredPatients = useMemo(() => {
    if (!search.trim()) return patients;

    const q = search.toLowerCase();

    return patients.filter((p) =>
      [p.custom_id, p.company_name, p.name, p.phone_number, p.gender, p.age]
        .filter(Boolean)
        .some((field) => field.toString().toLowerCase().includes(q)),
    );
  }, [patients, search]);

  /** 📄 PAGINATION LOGIC */
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Reset page when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredPatients.slice(
    indexOfFirstItem,
    indexOfLastItem,
  );
  const totalPages = Math.ceil(filteredPatients.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  if (loading) return <div>Loading...</div>;
  if (error) return <div className="text-red-500">{error}</div>;

  return (
    <div>
      <div className="responsive-container mt-6 sm:mt-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
            Patients
          </h1>
          <button
            onClick={() => navigate("/add-patient")}
            className="w-full sm:w-auto bg-[#7E4363] text-white text-lg px-6 py-3 sm:px-10 sm:py-4 rounded-lg shadow-md hover:bg-[#9b5778] transition duration-300"
          >
            + ADD PATIENT
          </button>
        </div>

        {/* Search */}
        <div className="flex gap-4 mb-6">
          <input
            type="text"
            placeholder="Search patients..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="p-3 rounded-full w-full sm:w-1/2 lg:w-1/3 border border-gray-300 focus:ring-2 focus:ring-[#7E4363]/20 outline-none transition-all"
          />
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 mb-8 overflow-x-auto">
          <table
            className="w-full border-separate"
            style={{ minWidth: "1000px", borderSpacing: "0" }}
          >
            <thead className="bg-[#7E4363] text-white uppercase tracking-wider text-sm font-semibold">
              <tr>
                <th className="px-6 py-5 text-left">Patient ID</th>
                <th className="px-6 py-5 text-left">Company</th>
                <th className="px-6 py-5 text-left">Name</th>
                <th className="px-6 py-5 text-left">Gender</th>
                <th className="px-6 py-5 text-left">Age</th>
                <th className="px-6 py-5 text-left">Contact No.</th>
                <th className="px-6 py-5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="text-gray-700">
              {currentItems.length > 0 ? (
                currentItems.map((p, index) => (
                  <tr
                    key={p.id}
                    className={`border-b transition duration-200 ${
                      index % 2 === 0 ? "bg-gray-50" : "bg-white"
                    } hover:bg-gray-100`}
                  >
                    <td className="px-6 py-4">{p.custom_id || p.id}</td>
                    <td className="px-6 py-4">{p.company_name || "—"}</td>
                    <td className="px-6 py-4 font-medium">{p.name}</td>
                    <td className="px-6 py-4">{p.gender}</td>
                    <td className="px-6 py-4">{p.age}</td>
                    <td className="px-6 py-4">{p.phone_number}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-4 whitespace-nowrap flex-nowrap">
                        <button
                          className="text-blue-500 hover:text-blue-700 transition-colors"
                          onClick={() => handleView(p)}
                          title="View"
                        >
                          <FaEye size={20} />
                        </button>
                        <button
                          className="text-green-500 hover:text-green-700 transition-colors"
                          onClick={() => handleEdit(p)}
                          title="Edit"
                        >
                          <FaEdit size={20} />
                        </button>
                        {/* <button
                          className="text-red-600 hover:text-red-800 transition-colors"
                          onClick={() => handleDelete(p.id)}
                          title="Delete"
                        >
                          <FaTrashAlt size={20} />
                        </button> */}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-gray-500">
                    No patients found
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
}
