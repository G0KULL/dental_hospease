import { useState, useEffect } from "react";
import RegistrationForm from "./RegistrationForm";
import { FaEdit, FaTrash, FaSearch, FaEye } from "react-icons/fa";
import registrationIcon from "../../assets/registration-form.png";
import historyIcon from "../../assets/history.svg";
import expectedIcon from "../../assets/expected.svg";
import onLoungeIcon from "../../assets/waiting-lounge.png";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";

export default function Appointment() {
  const location = useLocation();
  // Load activeTab from localStorage or location state
  const [activeTab, setActiveTab] = useState(() => {
    return (
      location.state?.activeTab ||
      localStorage.getItem("activeTab") ||
      "registration"
    );
  });

  // Update activeTab if navigation passes state
  useEffect(() => {
    if (location.state?.activeTab) {
      setActiveTab(location.state.activeTab);
    }
  }, [location.state]);

  // Helper for today's date (local YYYY-MM-DD)
  const getTodayString = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate(),
    ).padStart(2, "0")}`;
  };

  const [fromDate, setFromDate] = useState(getTodayString());
  const [toDate, setToDate] = useState(getTodayString());
  const [searchQuery, setSearchQuery] = useState("");

  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [expectedPatients, setExpectedPatients] = useState([]);
  const [onLoungePatients, setOnLoungePatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const navigate = useNavigate();
  const API_BASE = import.meta.env.VITE_API_BASE;

  // Save activeTab to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("activeTab", activeTab);
  }, [activeTab]);

  // Get user info from localStorage
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  const companyId = localStorage.getItem("company_id");
  const loggedInUserId = parseInt(localStorage.getItem("user_id"));

  // Fetch doctors
  useEffect(() => {
    const fetchDoctors = async () => {
      if (!token) return;

      try {
        const res = await fetch(`${API_BASE}/doctors/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
          if (res.status === 401) {
            setError("Session expired. Please log in again.");
            navigate("/");
            return;
          }
          throw new Error("Failed to load doctors");
        }
        const data = await res.json();

        // Filter by company for non-super-admin users
        const filteredDoctors =
          role !== "super_admin" && companyId
            ? data.filter((d) => String(d.company_id) === String(companyId))
            : data;

        setDoctors(filteredDoctors);
      } catch (err) {
        console.error("Error fetching doctors:", err);
        setError(err.message);
      }
    };
    fetchDoctors();
  }, [token, role, companyId, API_BASE, navigate]);

  const fetchAppointments = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/appointments/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch appointments");

      const data = await res.json();

      // Get today's date at midnight for accurate comparison
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Calculate next day string (YYYY-MM-DD)
      const nextDay = new Date(today);
      nextDay.setDate(nextDay.getDate() + 1);
      const nextDayStr = nextDay.toISOString().split("T")[0];

      // Automatically update visitDate for overdue Pending/On Lounge appointments
      const processedData = data.map((appt) => {
        const status = (appt.status || "Expected").toLowerCase();
        const visitDateStr = appt.visit_date || appt.visitDate;
        if (!visitDateStr) return appt;

        const visitDate = new Date(visitDateStr);
        visitDate.setHours(0, 0, 0, 0);

        if (
          (status === "expected" ||
            status === "on lounge" ||
            status === "lounge") &&
          visitDate < today
        ) {
          // Trigger background update on server
          fetch(`${API_BASE}/appointments/${appt.id}`, {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ visit_date: nextDayStr }),
          }).catch((err) =>
            console.error(`Auto-update failed for appt ${appt.id}:`, err),
          );

          // Update locally for immediate UI reflection
          return { ...appt, visit_date: nextDayStr, visitDate: nextDayStr };
        }
        return appt;
      });

      // Add doctor_user_id mapping (from backend or nested user object)
      const mapped = processedData.map((appt) => ({
        ...appt,
        doctor_user_id: appt.doctor?.user?.id || appt.doctor_id,
        company_name: appt.company?.name || "N/A",
      }));

      // Filter appointments based on role
      let filteredAppointments = mapped;
      if (role === "doctor") {
        filteredAppointments = mapped.filter(
          (a) => Number(a.doctor_user_id) === loggedInUserId,
        );
      }

      // Separate appointments into history and expected
      const history = [];
      const expected = [];
      const onLounge = [];

      filteredAppointments.forEach((appt) => {
        const visitDate = new Date(appt.visit_date || appt.visitDate);
        visitDate.setHours(0, 0, 0, 0);
        const status = appt.status ? appt.status.toLowerCase() : "";

        // "On Lounge" check (case-insensitive)
        if (status === "on lounge" || status === "lounge") {
          onLounge.push(appt);
        }
        // If visit date is tomorrow or later, it's expected
        else if (visitDate >= today) {
          expected.push(appt);
        } else {
          // Today or past dates go to history
          history.push(appt);
        }
      });

      console.log("Today:", today);
      console.log("History appointments:", history.length);
      console.log("Expected appointments:", expected.length);
      console.log("On Lounge appointments:", onLounge.length);

      setAppointments(history.sort((a, b) => b.id - a.id));
      setExpectedPatients(expected.sort((a, b) => b.id - a.id));
      setOnLoungePatients(onLounge.sort((a, b) => b.id - a.id));
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await fetch(`${API_BASE}/appointments/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.detail || "Failed to update status");
      }

      // Refresh data to reflect changes (e.g. move to different tab)
      await fetchAppointments();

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
        title: `Status updated to ${newStatus}`,
      });

      if (newStatus === "On Lounge") {
        setActiveTab("onLounge");
      }
    } catch (err) {
      console.error("Error updating status:", err);
      Swal.fire("Error", err.message || "Failed to update status", "error");
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [token, role, companyId, loggedInUserId, API_BASE]);

  // View/Edit/Delete
  const handleView = (appt) =>
    navigate("/RegistrationForm", {
      state: { appointment: appt, mode: "view" },
    });
  const handleEdit = (appt) =>
    navigate("/RegistrationForm", {
      state: { appointment: appt, mode: "edit" },
    });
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

    if (!result.isConfirmed) return;

    try {
      await axios.delete(`${API_BASE}/appointments/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Remove from both lists
      setAppointments((prev) => prev.filter((a) => a.id !== id));
      setExpectedPatients((prev) => prev.filter((a) => a.id !== id));

      Swal.fire("Deleted!", "Appointment deleted successfully!", "success");
    } catch (err) {
      console.error("Delete failed:", err);
      Swal.fire("Error", "Failed to delete appointment", "error");
    }
  };

  // Helpers
  const getDoctorName = (id) => {
    const doc = doctors.find((d) => d.id === id);
    return doc ? doc.user?.name || doc.name : "Unknown";
  };

  const formatDate = (d) => (d ? new Date(d).toISOString().split("T")[0] : "");

  const filterByDate = (data) => {
    return data.filter((appt) => {
      const apptDate = new Date(
        appt.visit_date || appt.visitDate || appt.registrationDate,
      );

      const from = fromDate ? new Date(fromDate) : null;
      const to = toDate ? new Date(toDate) : null;

      const apptTime = new Date(apptDate).setHours(0, 0, 0, 0);
      const fromTime = from ? from.setHours(0, 0, 0, 0) : null;
      const toTime = to ? to.setHours(0, 0, 0, 0) : null;

      if (fromTime && apptTime < fromTime) return false;
      if (toTime && apptTime > toTime) return false;

      return true;
    });
  };

  const handleSearch = () => {
    console.log("Search clicked:", { fromDate, toDate, searchQuery });
  };

  /** 📄 PAGINATION LOGIC */
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Reset page when tab or filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, fromDate, toDate, searchQuery]);

  const renderTable = (data, tableName) => {
    const filteredData = filterByDate(data);
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredData.length / itemsPerPage);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    return (
      <div className="space-y-6">
        {/* Search and Filters Section - Reverted to Original Design */}
        <div className="flex flex-col lg:flex-row gap-4 mb-6 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex flex-col sm:flex-row gap-4 flex-1">
            <div className="flex-1">
              <label className="block text-sm mb-1 font-medium text-gray-600 ml-2">
                From Date
              </label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="border border-gray-200 rounded-full px-5 py-2.5 w-full focus:ring-2 focus:ring-[#7E4363]/20 outline-none transition-all"
              />
            </div>
            <div className="flex-1">
              <label className="block text-sm mb-1 font-medium text-gray-600 ml-2">
                To Date
              </label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="border border-gray-200 rounded-full px-5 py-2.5 w-full focus:ring-2 focus:ring-[#7E4363]/20 outline-none transition-all"
              />
            </div>
          </div>
          <div className="flex items-end justify-end">
            <button
              type="button"
              onClick={handleSearch}
              className="flex items-center justify-center h-[42px] px-6 bg-[#7E4363] text-white rounded-full hover:bg-[#6d3a56] transition-colors shadow-md gap-2 whitespace-nowrap"
            >
              <FaSearch />
              <span className="md:hidden">Search</span>
              <span className="hidden md:inline">Search</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto bg-white rounded-2xl shadow-sm border border-gray-100">
          <table
            className="w-full text-left border-separate"
            style={{ minWidth: "1200px", borderSpacing: "0 0.75rem" }}
          >
            <thead className="bg-[#7E4363] text-white">
              <tr>
                <th className="px-4 py-3">S. No.</th>
                <th className="px-4 py-3">Patient Name</th>
                <th className="px-4 py-3">Age</th>
                <th className="px-4 py-3">Gender</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">
                  {tableName === "expected"
                    ? "Expected Visit Date"
                    : "Appointment Date"}
                </th>
                <th className="px-4 py-3">Doctor</th>
                <th className="px-4 py-3">Company</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Token</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.length === 0 ? (
                <tr>
                  <td colSpan={11} className="text-center py-8 text-gray-500">
                    {tableName === "expected"
                      ? "No expected patients found"
                      : "No appointments found"}
                  </td>
                </tr>
              ) : (
                currentItems.map((appt, idx) => (
                  <tr
                    key={appt.id}
                    className="border-b text-lg hover:bg-gray-100 transition-colors"
                  >
                    <td className="px-4 py-3">{appt.id}</td>
                    <td className="px-4 py-3">{appt.fullName}</td>
                    <td className="px-4 py-3">{appt.age || "-"}</td>
                    <td className="px-4 py-3">{appt.gender}</td>
                    <td className="px-4 py-3">{appt.mobile || "-"}</td>
                    <td className="px-4 py-3">
                      {formatDate(appt.visit_date || appt.visitDate)}
                    </td>
                    <td className="px-4 py-3">
                      {getDoctorName(appt.doctor_id)}
                    </td>
                    <td className="px-4 py-3">{appt.company_name}</td>
                    <td className="px-4 py-3">
                      {tableName === "expected" ? (
                        <select
                          value={appt.status || "Expected"}
                          onChange={(e) =>
                            handleStatusChange(appt.id, e.target.value)
                          }
                          className="border rounded-lg px-3 py-1 bg-white outline-none focus:ring-2 focus:ring-[#7E4363]/20"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <option value="Expected">Expected</option>
                          <option value="On Lounge">On Lounge</option>
                          <option value="At Optometry">At Optometry</option>
                          <option value="At Consultation">
                            At Consultation
                          </option>
                          <option value="At Pharmacy">At Pharmacy</option>
                          <option value="Completed">Completed</option>
                        </select>
                      ) : (
                        appt.status
                      )}
                    </td>
                    <td className="px-4 py-3">{appt.tokenNo || "-"}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3 whitespace-nowrap flex-nowrap">
                        <button
                          className="text-blue-500 hover:text-blue-700 transition-colors"
                          onClick={() => handleView(appt)}
                          title="View"
                        >
                          <FaEye size={20} />
                        </button>
                        <button
                          className="bg-black p-2 rounded text-white hover:bg-gray-800 transition-colors"
                          onClick={() => handleEdit(appt)}
                          title="Edit"
                        >
                          <FaEdit size={16} />
                        </button>
                        <button
                          className="bg-red-600 p-2 rounded text-white hover:bg-red-700 transition-colors"
                          onClick={() => handleDelete(appt.id)}
                          title="Delete"
                        >
                          <FaTrash size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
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
    );
  };

  if (loading)
    return <div className="p-6 text-center">Loading appointments...</div>;
  if (error)
    return (
      <div className="p-6 text-center text-red-500">
        Error: {error}
        <button
          onClick={() => window.location.reload()}
          className="ml-4 px-4 py-2 bg-blue-600 text-white rounded"
        >
          Retry
        </button>
      </div>
    );

  return (
    <div className="responsive-container mt-6 sm:mt-10">
      <div className="flex flex-col sm:flex-row justify-center gap-6 sm:gap-10 mb-8 flex-wrap">
        {[
          {
            key: "registration",
            label: "Registrations",
            icon: registrationIcon,
          },
          { key: "history", label: "Appointment History", icon: historyIcon },
          {
            key: "expected",
            label: "Expected Patient List",
            icon: expectedIcon,
          },
          {
            key: "onLounge",
            label: "On Lounge",
            icon: onLoungeIcon,
          },
        ].map((tab) => (
          <button
            key={tab.key}
            className={`px-4 sm:px-6 py-3 rounded-md font-poppins flex items-center gap-2 text-lg sm:text-2xl whitespace-nowrap transition-all ${
              activeTab === tab.key
                ? "bg-[#7E4363] text-white shadow-md"
                : "border border-[#CBDCEB] text-gray-700 hover:bg-gray-50"
            }`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.icon ? (
              <img
                src={tab.icon}
                alt={tab.label}
                className="w-5 h-5 sm:w-6 sm:h-6"
              />
            ) : (
              <span>{tab.emoji}</span>
            )}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="animate-fadeIn">
        {activeTab === "registration" && (
          <div className="rounded-xl p-4 sm:p-6 space-y-4 w-full bg-white shadow-sm border border-gray-100">
            <RegistrationForm doctors={doctors} />
          </div>
        )}
        {activeTab === "history" && (
          <div className="p-4 sm:p-6 rounded-xl bg-white w-full">
            {renderTable(appointments, "history")}
          </div>
        )}
        {activeTab === "expected" && (
          <div className="p-4 sm:p-6 rounded-xl bg-white w-full">
            {renderTable(expectedPatients, "expected")}
          </div>
        )}
        {activeTab === "onLounge" && (
          <div className="p-4 sm:p-6 rounded-xl bg-white w-full">
            {renderTable(onLoungePatients, "onLounge")}
          </div>
        )}
      </div>
    </div>
  );
}
