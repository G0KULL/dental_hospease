import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { FaEdit, FaTrashAlt, FaEye } from "react-icons/fa";
import Navbar2 from "../../components/Navbar2";
import Swal from "sweetalert2";

const UserManagement = () => {
  const API_BASE = import.meta.env.VITE_API_BASE;
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));

  const [search, setSearch] = useState("");

  // ✅ Fetch users from FastAPI
  const fetchUsers = async () => {
    setLoading(true);
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(`${API_BASE}/users/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error("Failed to fetch users");

      const data = await response.json();
      setUsers(data); // only company users if admin
    } catch (err) {
      console.error("Error fetching users:", err);
      Swal.fire(
        "Error",
        "❌ Failed to fetch users. Check login token.",
        "error",
      );
    } finally {
      setLoading(false);
    }
    console.log(token);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // ✅ Delete user
  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "Do you really want to delete this user?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    });
    if (!result.isConfirmed) return;
    const token = localStorage.getItem("token");

    try {
      const res = await fetch(`${API_BASE}/users/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error("Delete failed");
      Swal.fire("Success", "✅ User deleted successfully!", "success");
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "❌ Failed to delete user", "error");
    }
  };

  // ✅ Toggle active status
  const toggleActive = async (user) => {
    const token = localStorage.getItem("token");

    try {
      const updated = { ...user, is_active: !user.is_active };
      const res = await fetch(`${API_BASE}/users/${user.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updated),
      });
      if (!res.ok) throw new Error("Update failed");
      setUsers((prev) =>
        prev.map((u) =>
          u.id === user.id ? { ...u, is_active: !u.is_active } : u,
        ),
      );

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
        title: `User marked as ${!user.is_active ? "Active" : "Inactive"}`,
      });
    } catch (err) {
      console.error("Error updating status:", err);
      Swal.fire("Error", "❌ Failed to update status", "error");
    }
  };

  // ✅ Add new user
  const handleAdd = () => navigate("/AddUser");

  const handleEdit = (user) => {
    if (user.user_type?.toLowerCase() === "doctor") {
      // Find the doctor record for this user, then navigate using doctor.id
      const token = localStorage.getItem("token");
      fetch(`${API_BASE}/doctors/`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((r) => r.json())
        .then((docs) => {
          const matched = (docs || []).find(
            (d) => d.user && d.user_id === user.id,
          );
          if (matched) navigate(`/doctors/edit/${matched.id}`);
          else
            Swal.fire(
              "Info",
              "Doctor profile not found for this user.",
              "info",
            );
        })
        .catch((err) => {
          console.error(err);
          Swal.fire("Error", "Failed to locate doctor profile.", "error");
        });
    } else {
      navigate("/AddUser", { state: { user, mode: "edit" } });
    }
  };

  const handleView = (user) => {
    if (user.user_type?.toLowerCase() === "doctor") {
      // Resolve doctor record by linked user id before navigating
      const token = localStorage.getItem("token");
      fetch(`${API_BASE}/doctors/`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((r) => r.json())
        .then((docs) => {
          const matched = (docs || []).find(
            (d) => d.user && d.user_id === user.id,
          );
          if (matched) navigate(`/doctors/view/${matched.id}`);
          else
            Swal.fire(
              "Info",
              "Doctor profile not found for this user.",
              "info",
            );
        })
        .catch((err) => {
          console.error(err);
          Swal.fire("Error", "Failed to locate doctor profile.", "error");
        });
    } else {
      navigate("/AddUser", { state: { user, mode: "view" } });
    }
  };

  /** 🔎 SEARCH LOGIC */
  const filteredUsers = useMemo(() => {
    if (!search.trim()) return users;

    const q = search.toLowerCase();

    return users.filter((u) =>
      [u.id, u.name, u.phone, u.user_type, u.company_name]
        .filter(Boolean)
        .some((field) => field.toString().toLowerCase().includes(q)),
    );
  }, [users, search]);

  /** 📄 PAGINATION LOGIC */
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Reset page when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredUsers.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  return (
    <div>
      <Navbar2 />
      <div className="responsive-container mt-6 sm:mt-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
            Users
          </h1>
          <button
            onClick={handleAdd}
            className="w-full sm:w-auto bg-[#7E4363] text-white text-lg px-6 py-3 sm:px-10 sm:py-4 rounded-lg shadow-md hover:bg-[#9b5778] transition duration-300"
          >
            + Add User
          </button>
        </div>

        {/* Search */}
        <div className="flex gap-4 mb-6">
          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="p-3 rounded-full w-full sm:w-1/2 lg:w-1/3 border border-gray-300 focus:ring-2 focus:ring-[#7E4363]/20 outline-none transition-all"
          />
        </div>

        {loading ? (
          <p className="text-center text-lg text-gray-500 py-10">
            Loading users...
          </p>
        ) : users.length === 0 ? (
          <p className="text-center text-lg text-gray-500 py-10">
            No users found.
          </p>
        ) : (
          <>
            <div className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 mb-8 overflow-x-auto">
              <table
                className="w-full border-separate"
                style={{ minWidth: "800px", borderSpacing: "0" }}
              >
                <thead className="bg-[#7E4363] text-white text-lg uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-5 text-left">User ID</th>
                    <th className="px-6 py-5 text-left">Name</th>
                    <th className="px-6 py-5 text-left">Company</th>
                    <th className="px-6 py-5 text-left">User Type</th>
                    <th className="px-6 py-5 text-left">Phone</th>
                    <th className="px-6 py-5 text-center">Active</th>
                    <th className="px-6 py-5 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="text-gray-700">
                  {currentItems.length > 0 ? (
                    currentItems.map((user, index) => (
                      <tr
                        key={user.id}
                        className={`border-b transition duration-200 ${
                          index % 2 === 0 ? "bg-gray-50" : "bg-white"
                        } hover:bg-gray-100`}
                      >
                        <td className="px-6 py-4">{user.id}</td>
                        <td className="px-6 py-4 font-medium">{user.name}</td>
                        <td className="px-6 py-4">
                          {user.company_name || "—"}
                        </td>
                        <td className="px-6 py-4 capitalize">
                          {user.user_type || "—"}
                        </td>
                        <td className="px-6 py-4">{user.phone}</td>
                        <td className="px-6 py-4 text-center">
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              checked={user.is_active}
                              onChange={() => toggleActive(user)}
                              className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-gray-300 rounded-full peer-checked:bg-green-500 relative transition-all">
                              <span
                                className={`absolute top-[2px] left-[2px] h-5 w-5 bg-white rounded-full transition-all ${
                                  user.is_active ? "translate-x-5" : ""
                                }`}
                              ></span>
                            </div>
                            <span className="ml-2 text-sm font-medium text-gray-700">
                              {user.is_active ? "Active" : "Inactive"}
                            </span>
                          </label>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-4 whitespace-nowrap">
                            <button
                              onClick={() => handleView(user)}
                              className="text-blue-600 hover:text-blue-800 transition-colors"
                              title="View"
                            >
                              <FaEye size={20} />
                            </button>
                            <button
                              onClick={() => handleEdit(user)}
                              className="text-yellow-500 hover:text-yellow-700 transition-colors"
                              title="Edit"
                            >
                              <FaEdit size={20} />
                            </button>
                            <button
                              onClick={() => handleDelete(user.id)}
                              className="text-red-600 hover:text-red-800 transition-colors"
                              title="Delete"
                            >
                              <FaTrashAlt size={20} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="text-center py-6">
                        No users found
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
          </>
        )}
      </div>
    </div>
  );
};

export default UserManagement;
