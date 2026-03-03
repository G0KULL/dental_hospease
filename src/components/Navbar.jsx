import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  User,
  Lock,
  LogOut,
  ChevronDown,
  Bell,
  Settings,
  ArrowLeft,
  LayoutDashboard,
  Users,
  Calendar,
} from "lucide-react";
import { handleLogout } from "../utils/setupInterceptors";

export default function Navbar() {
  const API_BASE = import.meta.env.VITE_API_BASE;
  const navigate = useNavigate();
  const location = useLocation();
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
    <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50 shadow-2xl">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 sm:h-20">
          {/* Left: Brand & Navigation */}
          <div className="flex items-center gap-8">
            <div
              className="flex items-center gap-3 cursor-pointer group"
              onClick={() => navigate("/home")}
            >
              <div className="w-10 h-10 bg-sky-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-sky-900/40 group-hover:bg-sky-400 transition-all">
                <span className="text-xl font-bold font-kinghood">H</span>
              </div>
              <div className="hidden lg:flex flex-col">
                <span className="text-xl font-bold text-white tracking-tight leading-none font-kinghood">
                  HospEase
                </span>
                <span className="text-[10px] font-bold text-sky-400 uppercase tracking-widest mt-0.5">
                  Dental Suite
                </span>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-1">
              <nav className="flex items-center space-x-1">
                <button
                  onClick={() => navigate("/home")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${location.pathname === "/home" ? "bg-sky-500/10 text-sky-400" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Home
                </button>
                <button
                  onClick={() => navigate("/dental-worklist")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${location.pathname === "/dental-worklist" ? "bg-sky-500/10 text-sky-400" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}
                >
                  <Users className="w-4 h-4" />
                  Patients
                </button>
                <button
                  onClick={() => navigate("/appointment")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${location.pathname === "/appointment" ? "bg-sky-500/10 text-sky-400" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}
                >
                  <Calendar className="w-4 h-4" />
                  Calendar
                </button>
              </nav>
            </div>
          </div>

          {/* Right: Actions & Profile */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 pr-4 border-r border-slate-800">
              <button className="p-2.5 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition-all relative group">
                <Bell className="w-5 h-5" />
                <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-slate-900 group-hover:scale-110 transition-transform" />
              </button>
              <button
                onClick={() => navigate(-1)}
                className="p-2.5 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition-all"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            </div>

            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setOpen(!open)}
                className="flex items-center gap-3 p-1 rounded-xl hover:bg-white/5 transition-all group"
              >
                <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center overflow-hidden transition-transform group-hover:scale-105">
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
                    <User className="w-5 h-5 text-sky-400" />
                  )}
                </div>
                <div className="hidden md:flex flex-col items-start mr-1">
                  <span className="text-sm font-bold text-white leading-tight">
                    {localStorage.getItem("user_name") || "Dr. Staff"}
                  </span>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                    {localStorage.getItem("role") || "Specialist"}
                  </span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-slate-500 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
                />
              </button>

              {/* Enhanced Dropdown */}
              {open && (
                <div className="absolute right-0 mt-3 w-64 bg-slate-900 rounded-2xl shadow-2xl border border-slate-800 py-3 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="px-5 py-3 border-b border-slate-800 mb-2">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-1">
                      Clinic Access
                    </p>
                    <p className="text-sm font-bold text-white truncate">
                      {localStorage.getItem("user_name") || "Provider"}
                    </p>
                  </div>
                  <div className="px-2 space-y-1">
                    <button
                      onClick={() => {
                        navigate("/profile");
                        setOpen(false);
                      }}
                      className="flex items-center gap-3 w-full px-3 py-2.5 text-sm font-bold text-slate-400 hover:bg-sky-500 hover:text-white rounded-xl transition-all"
                    >
                      <User className="w-4 h-4" /> My Profile
                    </button>
                    <button
                      onClick={() => {
                        navigate("/changepassword");
                        setOpen(false);
                      }}
                      className="flex items-center gap-3 w-full px-3 py-2.5 text-sm font-bold text-slate-400 hover:bg-sky-500 hover:text-white rounded-xl transition-all"
                    >
                      <Lock className="w-4 h-4" /> Security
                    </button>
                    <button
                      onClick={() => {
                        navigate("/settings");
                        setOpen(false);
                      }}
                      className="flex items-center gap-3 w-full px-3 py-2.5 text-sm font-bold text-slate-400 hover:bg-sky-500 hover:text-white rounded-xl transition-all"
                    >
                      <Settings className="w-4 h-4" /> Settings
                    </button>
                  </div>
                  <div className="h-px bg-slate-800 my-3" />
                  <div className="px-2">
                    <button
                      onClick={() => {
                        handleLogout();
                        setOpen(false);
                      }}
                      className="flex items-center gap-3 w-full px-3 py-2.5 text-sm font-bold text-rose-400 hover:bg-rose-500 hover:text-white rounded-xl transition-all"
                    >
                      <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
