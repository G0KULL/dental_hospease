import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { User, Lock, LogOut, ChevronDown, Bell, Settings } from "lucide-react";
import { handleLogout } from "../utils/setupInterceptors";

export default function Navbar() {
  const API_BASE = import.meta.env.VITE_API_BASE;
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [userImage, setUserImage] = useState(
    localStorage.getItem("user_photo") || null,
  );
  const menuRef = useRef(null);

  useEffect(() => {
    const fetchUserPhoto = async () => {
      const userId = localStorage.getItem("user_id");
      const token = localStorage.getItem("token");
      if (!userId || !token) return;

      try {
        const res = await fetch(`${API_BASE}/users/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.ok) {
          const data = await res.json();
          if (data.photo) {
            setUserImage(data.photo);
          }
        }
      } catch (err) {
        console.error("Failed to fetch user photo:", err);
      }
    };

    fetchUserPhoto();
  }, [API_BASE]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 sm:h-20">
          {/* Brand */}
          <div
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => navigate("/home")}
          >
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-100 group-hover:bg-indigo-700 transition-all">
              <span className="text-xl font-bold font-kinghood">H</span>
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold text-slate-900 tracking-tight leading-none font-kinghood">
                HospEase
              </span>
              <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest mt-0.5">
                Dental Care Suite
              </span>
            </div>
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Utility Icons */}
            <div className="hidden sm:flex items-center gap-1 mr-2 border-r border-slate-100 pr-4">
              <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-all">
                <Bell className="w-5 h-5" />
              </button>
              <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-all">
                <Settings className="w-5 h-5" />
              </button>
            </div>

            {/* Profile Menu */}
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setOpen(!open)}
                className="flex items-center gap-3 p-1.5 pl-3 border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all group"
              >
                <div className="flex flex-col items-end hidden md:flex mr-1">
                  <span className="text-xs font-bold text-slate-900">
                    {localStorage.getItem("user_name") || "Dr. Professional"}
                  </span>
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                    {localStorage.getItem("role") || "Specialist"}
                  </span>
                </div>
                <div className="w-9 h-9 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center overflow-hidden transition-transform group-hover:scale-105">
                  {userImage ? (
                    <img
                      src={
                        userImage.startsWith("http")
                          ? userImage
                          : `${API_BASE}/${userImage}`
                      }
                      alt="User"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-5 h-5 text-indigo-600" />
                  )}
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
                />
              </button>

              {/* Dropdown */}
              {open && (
                <div className="absolute right-0 mt-3 w-56 bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 py-2 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="px-4 py-2 mb-2 border-b border-slate-50">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      Account Details
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      navigate("/profile");
                      setOpen(false);
                    }}
                    className="flex items-center gap-3 w-full px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 hover:text-indigo-600 transition-colors"
                  >
                    <User className="w-4 h-4" /> My Profile
                  </button>
                  <button
                    onClick={() => {
                      navigate("/changepassword");
                      setOpen(false);
                    }}
                    className="flex items-center gap-3 w-full px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 hover:text-indigo-600 transition-colors"
                  >
                    <Lock className="w-4 h-4" /> Security Settings
                  </button>
                  <div className="h-px bg-slate-100 my-2" />
                  <button
                    onClick={() => {
                      handleLogout();
                      setOpen(false);
                    }}
                    className="flex items-center gap-3 w-full px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
