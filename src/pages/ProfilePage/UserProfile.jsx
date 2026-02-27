import React, { useState, useEffect } from "react";
import { Pencil, Save, X } from "lucide-react";
import { FaUserShield } from "react-icons/fa";
import Swal from "sweetalert2";

const ProfileEdit = () => {
  const [profile, setProfile] = useState(null);
  const [restricted, setRestricted] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const token = localStorage.getItem("token"); // assuming JWT token
  const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));

  const [activeView, setActiveView] = useState("profile");
  // "profile" | "privilege"

  // Privilege management state
  const [users, setUsers] = useState([]);
  const [editingUser, setEditingUser] = useState(null);
  const [selectedRole, setSelectedRole] = useState("");

  const userTypes = [
    { value: "doctor", label: "Doctor" },
    { value: "optometrist", label: "Optometrist" },
    { value: "receptionist", label: "Receptionist" },
    { value: "pharmacist", label: "Pharmacist" },
    { value: "optician", label: "Optician" },
    { value: "counsellor", label: "Counsellor" },
    { value: "accountant", label: "Accountant" },
    { value: "admin", label: "Admin" },
    { value: "super_admin", label: "Super Admin" },
  ];

  // Fetch logged-in user profile
  useEffect(() => {
    if (!token) return;

    const API_BASE = import.meta.env.VITE_API_BASE;
    fetch(`${API_BASE}/users/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch profile");
        return res.json();
      })
      .then((data) => {
        const backendBase = API_BASE;
        const fullPhotoURL = data.photo
          ? `${backendBase}/${data.photo.replace(/^\/?/, "")}` // ensure no double slash
          : "/icons/profile.jpg";

        setProfile({
          ...data,
          photo: fullPhotoURL,
        });

        // Restrict editing for doctors if needed
        if (data.user_type?.toLowerCase() === "doctor") setRestricted(true);
      })

      .catch((err) => console.error(err));
  }, [token]);

  // Fetch users for privilege management
  const fetchUsers = async () => {
    const API_BASE = import.meta.env.VITE_API_BASE;
    try {
      const response = await fetch(`${API_BASE}/users/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error("Failed to fetch users");

      const data = await response.json();
      setUsers(data);
    } catch (err) {
      console.error("Error fetching users:", err);
      Swal.fire("Error", "❌ Failed to fetch users.", "error");
    }
  };

  // Handle role change
  const handleRoleChange = (user, newRole) => {
    setEditingUser(user);
    setSelectedRole(newRole);
  };

  // Save role change
  const saveRoleChange = async () => {
    if (!editingUser || !selectedRole) return;

    const API_BASE = import.meta.env.VITE_API_BASE;

    try {
      const response = await fetch(`${API_BASE}/users/${editingUser.id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_type: selectedRole,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to update user role");
      }

      const updatedUser = await response.json();

      // Update the users list
      setUsers(
        users.map((user) => (user.id === editingUser.id ? updatedUser : user)),
      );

      setEditingUser(null);
      setSelectedRole("");
      Swal.fire("Success", "✅ User role updated successfully!", "success");
    } catch (err) {
      console.error("Error updating user role:", err);
      Swal.fire(
        "Error",
        "❌ Failed to update user role: " + err.message,
        "error",
      );
    }
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingUser(null);
    setSelectedRole("");
  };

  // Check if current user can manage privileges
  const canManagePrivileges =
    localStorage?.role === "admin" || localStorage?.role === "super_admin";

  // Fetch users when privilege tab is active
  useEffect(() => {
    if (activeView === "privilege" && canManagePrivileges) {
      fetchUsers();
    }
  }, [activeView, canManagePrivileges]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile({ ...profile, [name]: value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () =>
        setProfile({
          ...profile,
          photo: reader.result, // preview
          photoFile: file, // upload
        });

      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    try {
      const formData = new FormData();

      // Add all the editable fields if they have valid values
      if (profile.name) formData.append("name", profile.name);
      if (profile.gender && profile.gender !== "null")
        formData.append("gender", profile.gender);
      if (profile.dob && profile.dob !== "null")
        formData.append("dob", profile.dob);
      if (profile.blood_group && profile.blood_group !== "null")
        formData.append("blood_group", profile.blood_group);
      if (profile.age !== undefined && profile.age !== null)
        formData.append("age", profile.age.toString());
      if (profile.phone) formData.append("phone", profile.phone);
      if (profile.address) formData.append("address", profile.address);
      if (profile.education) formData.append("education", profile.education);

      // Add photo file if it exists
      if (profile.photoFile) {
        formData.append("photo", profile.photoFile);
      }

      const API_BASE = import.meta.env.VITE_API_BASE;
      const res = await fetch(`${API_BASE}/users/me`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.detail || "Failed to update profile");
      }

      const data = await res.json();

      // Update the profile with the response data
      const backendBase = API_BASE;
      const fullPhotoURL = data.photo
        ? `${backendBase}/${data.photo.replace(/^\/?/, "")}`
        : "/icons/profile.jpg";

      setProfile({
        ...data,
        photo: fullPhotoURL,
      });

      setIsEditing(false);
      Swal.fire("Success", "Profile updated successfully!", "success");
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Failed to update profile: " + err.message, "error");
    }
  };

  if (!profile) {
    return (
      <div className="flex items-center justify-center h-[70vh]">
        <p>Loading profile...</p>
      </div>
    );
  }

  if (restricted) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] text-center">
        <h2 className="text-2xl font-bold text-red-600 mb-2">
          Access Restricted
        </h2>
        <p className="text-gray-600">
          Doctor users are not allowed to edit the profile information.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="responsive-container mt-6 sm:mt-10">
        {/* Tabs and Actions Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div className="flex items-center space-x-1 border-b border-gray-200 w-full sm:w-auto overflow-x-auto">
            <button
              onClick={() => setActiveView("profile")}
              className={`px-4 py-2 font-semibold text-lg transition-all border-b-2 whitespace-nowrap ${
                activeView === "profile"
                  ? "text-[#7E4363] border-[#7E4363]"
                  : "text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              My Profile
            </button>

            {canManagePrivileges && (
              <button
                onClick={() => setActiveView("privilege")}
                className={`px-4 py-2 font-semibold text-lg transition-all border-b-2 whitespace-nowrap ${
                  activeView === "privilege"
                    ? "text-[#7E4363] border-[#7E4363]"
                    : "text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                Set Privileges
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center justify-center gap-2 bg-[#7E4363] text-white px-6 py-2 rounded-lg hover:bg-[#6a3553] transition shadow-sm w-full sm:w-auto"
              >
                <Pencil size={18} /> Edit Profile
              </button>
            ) : (
              <div className="flex gap-3 w-full sm:w-auto">
                <button
                  onClick={handleSave}
                  className="flex flex-1 sm:flex-none items-center justify-center gap-2 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition shadow-sm"
                >
                  <Save size={18} /> Save
                </button>
                <button
                  onClick={() => setIsEditing(false)}
                  className="flex flex-1 sm:flex-none items-center justify-center gap-2 bg-gray-400 text-white px-6 py-2 rounded-lg hover:bg-gray-500 transition shadow-sm"
                >
                  <X size={18} /> Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {activeView === "profile" && (
          <div className="space-y-8 animate-fadeIn">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              {/* Profile Top Banner */}
              <div className="h-32 bg-gradient-to-r from-[#7E4363] to-[#a35b82]"></div>

              <div className="px-8 pb-8 -mt-12">
                <div className="flex flex-col md:flex-row items-center md:items-end gap-6 mb-8">
                  <div className="relative group">
                    <img
                      src={profile.photo}
                      alt="Profile"
                      className="w-32 h-32 md:w-40 md:h-40 rounded-2xl object-cover bg-white border-4 border-white shadow-lg"
                    />
                    {isEditing && (
                      <div className="absolute inset-0 bg-black/40 rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition duration-300">
                        <label
                          htmlFor="photo-upload"
                          className="cursor-pointer text-white flex flex-col items-center gap-1"
                        >
                          <Pencil size={24} />
                          <span className="text-xs font-medium">
                            Update Photo
                          </span>
                        </label>
                        <input
                          type="file"
                          id="photo-upload"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="hidden"
                        />
                      </div>
                    )}
                  </div>

                  <div className="text-center md:text-left pb-2">
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
                      {profile.name || "User Name"}
                    </h2>
                    <p className="text-gray-500 font-medium capitalize">
                      {profile.user_type || "Role"}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Personal Information */}
                  <div className="lg:col-span-3">
                    <h3 className="text-lg font-bold text-gray-800 mb-6 border-l-4 border-[#7E4363] pl-3">
                      Personal Information
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      <div className="space-y-1">
                        <label className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
                          Full Name
                        </label>
                        <input
                          type="text"
                          name="name"
                          value={profile.name || ""}
                          onChange={handleChange}
                          readOnly={!isEditing}
                          className={`w-full border rounded-xl p-3 outline-none transition-all ${
                            isEditing
                              ? "border-gray-300 focus:ring-2 focus:ring-[#7E4363]/20 focus:border-[#7E4363]"
                              : "bg-gray-50 border-gray-100 text-gray-700"
                          }`}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
                          Gender
                        </label>
                        <select
                          name="gender"
                          value={profile.gender || ""}
                          onChange={handleChange}
                          disabled={!isEditing}
                          className={`w-full border rounded-xl p-3 outline-none transition-all ${
                            isEditing
                              ? "border-gray-300 focus:ring-2 focus:ring-[#7E4363]/20 focus:border-[#7E4363]"
                              : "bg-gray-50 border-gray-100 text-gray-700 cursor-not-allowed"
                          }`}
                        >
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                          <option value="PreferNotToSay">
                            Prefer not to say
                          </option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
                          Date of Birth
                        </label>
                        <input
                          type="date"
                          name="dob"
                          value={profile.dob || ""}
                          onChange={handleChange}
                          readOnly={!isEditing}
                          className={`w-full border rounded-xl p-3 outline-none transition-all ${
                            isEditing
                              ? "border-gray-300 focus:ring-2 focus:ring-[#7E4363]/20 focus:border-[#7E4363]"
                              : "bg-gray-50 border-gray-100 text-gray-700"
                          }`}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
                          Blood Group
                        </label>
                        <input
                          type="text"
                          name="blood_group"
                          value={profile.blood_group || ""}
                          onChange={handleChange}
                          readOnly={!isEditing}
                          className={`w-full border rounded-xl p-3 outline-none transition-all ${
                            isEditing
                              ? "border-gray-300 focus:ring-2 focus:ring-[#7E4363]/20 focus:border-[#7E4363]"
                              : "bg-gray-50 border-gray-100 text-gray-700"
                          }`}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Professional & Administrative */}
                  <div className="lg:col-span-3">
                    <h3 className="text-lg font-bold text-gray-800 mb-6 border-l-4 border-[#7E4363] pl-3">
                      Professional Info
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      <div className="space-y-1">
                        <label className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
                          User ID
                        </label>
                        <input
                          type="text"
                          value={profile.id || ""}
                          disabled
                          className="w-full border border-gray-100 bg-gray-50 text-gray-500 rounded-xl p-3 cursor-not-allowed"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
                          Role
                        </label>
                        <input
                          type="text"
                          value={profile.user_type || ""}
                          disabled
                          className="w-full border border-gray-100 bg-gray-50 text-gray-500 rounded-xl p-3 capitalize cursor-not-allowed"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
                          Company
                        </label>
                        <input
                          type="text"
                          value={profile.company_name || ""}
                          disabled
                          className="w-full border border-gray-100 bg-gray-50 text-gray-500 rounded-xl p-3 cursor-not-allowed"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
                          Qualification
                        </label>
                        <input
                          type="text"
                          name="education"
                          value={profile.education || ""}
                          onChange={handleChange}
                          readOnly={!isEditing}
                          placeholder="e.g. MBBS, FRCS"
                          className={`w-full border rounded-xl p-3 outline-none transition-all ${
                            isEditing
                              ? "border-gray-300 focus:ring-2 focus:ring-[#7E4363]/20 focus:border-[#7E4363]"
                              : "bg-gray-50 border-gray-100 text-gray-700"
                          }`}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div className="lg:col-span-3">
                    <h3 className="text-lg font-bold text-gray-800 mb-6 border-l-4 border-[#7E4363] pl-3">
                      Contact Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="space-y-1">
                        <label className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
                          Phone Number
                        </label>
                        <input
                          type="text"
                          name="phone"
                          value={profile.phone || ""}
                          onChange={handleChange}
                          readOnly={!isEditing}
                          className={`w-full border rounded-xl p-3 outline-none transition-all ${
                            isEditing
                              ? "border-gray-300 focus:ring-2 focus:ring-[#7E4363]/20 focus:border-[#7E4363]"
                              : "bg-gray-50 border-gray-100 text-gray-700"
                          }`}
                        />
                      </div>
                      <div className="space-y-1 md:col-span-2">
                        <label className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
                          Email Address
                        </label>
                        <input
                          type="email"
                          value={profile.email || ""}
                          disabled
                          className="w-full border border-gray-100 bg-gray-50 text-gray-500 rounded-xl p-3 cursor-not-allowed"
                        />
                      </div>
                      <div className="space-y-1 md:col-span-3">
                        <label className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
                          Residential Address
                        </label>
                        <textarea
                          name="address"
                          value={profile.address || ""}
                          onChange={handleChange}
                          readOnly={!isEditing}
                          rows="3"
                          className={`w-full border rounded-xl p-3 outline-none transition-all resize-none ${
                            isEditing
                              ? "border-gray-300 focus:ring-2 focus:ring-[#7E4363]/20 focus:border-[#7E4363]"
                              : "bg-gray-50 border-gray-100 text-gray-700"
                          }`}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeView === "privilege" && canManagePrivileges && (
          <div className="animate-fadeIn">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-8 pb-4">
                <div className="flex items-center gap-3 mb-2">
                  <FaUserShield className="text-2xl text-[#7E4363]" />
                  <h2 className="text-2xl font-bold text-gray-800">
                    User Privilege Management
                  </h2>
                </div>
                <p className="text-gray-500">
                  Assign and manage system access levels for staff members.
                </p>
              </div>

              <div className="p-8 pt-4 overflow-x-auto">
                <table
                  className="w-full border-separate"
                  style={{ minWidth: "1000px", borderSpacing: "0" }}
                >
                  <thead className="bg-[#7E4363] text-white uppercase tracking-wider text-sm font-semibold">
                    <tr>
                      <th className="px-6 py-5 text-left first:rounded-tl-xl">
                        User ID
                      </th>
                      <th className="px-6 py-5 text-left">Staff Member</th>
                      <th className="px-6 py-5 text-left">Email Address</th>
                      <th className="px-6 py-5 text-left">Access Level</th>
                      <th className="px-6 py-5 text-left">Organization</th>
                      <th className="px-6 py-5 text-left">Status</th>
                      <th className="px-6 py-5 text-center last:rounded-tr-xl">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="text-gray-700">
                    {users.map((user, index) => (
                      <tr
                        key={user.id}
                        className={`border-b transition duration-200 ${
                          index % 2 === 0 ? "bg-gray-50" : "bg-white"
                        } hover:bg-gray-100`}
                      >
                        <td className="px-6 py-4 border-b border-gray-100">
                          {user.id}
                        </td>
                        <td className="px-6 py-4 border-b border-gray-100 font-medium text-gray-900">
                          {user.name}
                        </td>
                        <td className="px-6 py-4 border-b border-gray-100">
                          {user.email || "—"}
                        </td>
                        <td className="px-6 py-4 border-b border-gray-100">
                          {editingUser?.id === user.id ? (
                            <select
                              value={selectedRole}
                              onChange={(e) => setSelectedRole(e.target.value)}
                              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#7E4363]/20 focus:border-[#7E4363] bg-white transition-all shadow-sm"
                            >
                              {userTypes.map((type) => (
                                <option key={type.value} value={type.value}>
                                  {type.label}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <span className="capitalize bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs font-semibold tracking-wide">
                              {user.user_type || "—"}
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 border-b border-gray-100 text-gray-500 italic">
                          {user.company_name || "—"}
                        </td>
                        <td className="px-6 py-4 border-b border-gray-100">
                          <span
                            className={`px-3 py-1 text-xs font-bold rounded-full uppercase tracking-widest ${
                              user.is_active
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {user.is_active ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="px-6 py-4 border-b border-gray-100 text-center">
                          {editingUser?.id === user.id ? (
                            <div className="flex justify-center gap-2">
                              <button
                                onClick={saveRoleChange}
                                className="bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg flex items-center text-xs font-bold transition shadow-sm"
                              >
                                <Save size={14} className="mr-1.5" />
                                Save
                              </button>
                              <button
                                onClick={cancelEdit}
                                className="bg-gray-500 hover:bg-gray-600 text-white px-3 py-1.5 rounded-lg flex items-center text-xs font-bold transition shadow-sm"
                              >
                                <X size={14} className="mr-1.5" />
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() =>
                                handleRoleChange(user, user.user_type)
                              }
                              className="inline-flex items-center gap-2 bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 px-4 py-2 rounded-lg transition duration-200 text-xs font-bold shadow-sm"
                            >
                              <Pencil size={12} />
                              Modify Access
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeView === "privilege" && !canManagePrivileges && (
          <div className="max-w-2xl mx-auto py-20 animate-fadeIn">
            <div className="text-center bg-white p-12 rounded-3xl shadow-sm border border-gray-100">
              <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <FaUserShield className="text-3xl text-red-500" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Access Restricted
              </h2>
              <p className="text-gray-500 mb-8 max-w-sm mx-auto">
                Only system administrators and super admins have permissions to
                modify user access levels.
              </p>
              <button
                onClick={() => setActiveView("profile")}
                className="text-[#7E4363] font-bold hover:underline"
              >
                Back to my profile
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfileEdit;
