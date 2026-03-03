import React, { useState, useEffect } from "react";
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  ChevronRight,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { startExpirationTimer } from "../utils/setupInterceptors";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const navigate = useNavigate();
  const API_BASE = import.meta.env.VITE_API_BASE;

  useEffect(() => {
    const savedEmail = localStorage.getItem("savedEmail");
    const savedPassword = localStorage.getItem("savedPassword");
    if (savedEmail && savedPassword) {
      setEmail(savedEmail);
      setPassword(savedPassword);
      setRememberMe(true);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const errData = await res.json();
        setError(errData.detail || "Invalid clinical credentials");
        return;
      }

      const data = await res.json();
      if (rememberMe) {
        localStorage.setItem("savedEmail", email);
        localStorage.setItem("savedPassword", password);
      } else {
        localStorage.removeItem("savedEmail");
        localStorage.removeItem("savedPassword");
      }

      localStorage.setItem("token", data.access_token);
      localStorage.setItem("role", data.role);
      localStorage.setItem("company_id", data.company_id);
      localStorage.setItem("user_name", data.name);
      localStorage.setItem("user_id", data.user_id);
      localStorage.setItem("user_photo", data.photo || "");

      startExpirationTimer();
      navigate("/home");
    } catch (err) {
      setError("Clinical server communication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f0f7ff] relative overflow-hidden font-poppins">
      {/* Structural background elements */}
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-sky-100/50 rounded-full -mr-96 -mt-96 blur-[120px]" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-sky-50/50 rounded-full -ml-48 -mb-48 blur-[100px]" />

      <div className="relative w-full max-w-lg z-10 p-6 animate-in fade-in zoom-in duration-500">
        <div className="bg-white rounded-[3rem] shadow-2xl shadow-sky-200/50 border border-blue-100 overflow-hidden">
          {/* Professional Header - Clinical Blue */}
          <div className="bg-sky-600 p-12 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
              <div className="absolute transform rotate-45 translate-x-12 -translate-y-12">
                <Stethoscope className="w-80 h-80 text-white" />
              </div>
            </div>

            <div className="relative z-10 flex flex-col items-center gap-5">
              <div className="w-20 h-20 bg-white/10 backdrop-blur-xl rounded-3xl flex items-center justify-center border border-white/20 shadow-2xl shadow-sky-900/20 group">
                <Stethoscope className="w-10 h-10 text-white group-hover:scale-110 transition-transform" />
              </div>
              <div className="space-y-1">
                <h1 className="text-4xl font-extrabold text-white tracking-tighter">
                  HospEase
                </h1>
                <p className="text-sky-100 text-[10px] font-bold uppercase tracking-[0.4em] opacity-80">
                  Clinical Management Suite
                </p>
              </div>
            </div>
          </div>

          {/* Clinical Login Form */}
          <div className="p-10 md:p-14 bg-[#fcfdff]">
            <div className="mb-10 text-center md:text-left">
              <h2 className="text-3xl font-bold text-slate-800 tracking-tight">
                System Authenticate
              </h2>
              <p className="text-slate-500 font-medium mt-2">
                Please enter authorized credentials to access clinical services.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="space-y-3">
                <label className="text-[10px] font-bold text-sky-400 uppercase tracking-widest ml-1">
                  Medical ID / Email
                </label>
                <div className="relative group">
                  <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-sky-300 group-focus-within:text-sky-600 transition-colors" />
                  <input
                    type="email"
                    placeholder="practitioner@hospease.pro"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-16 pl-14 pr-6 bg-white border border-blue-100 rounded-2xl focus:border-sky-600 focus:ring-4 focus:ring-sky-50 outline-none transition-all font-semibold text-slate-700 placeholder:text-slate-300 shadow-sm"
                    required
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center px-1">
                  <label className="text-[10px] font-bold text-sky-400 uppercase tracking-widest">
                    Access Code
                  </label>
                  <button
                    type="button"
                    className="text-[10px] font-bold text-sky-600 uppercase tracking-widest hover:text-sky-700 underline underline-offset-4"
                  >
                    Recover
                  </button>
                </div>
                <div className="relative group">
                  <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-sky-300 group-focus-within:text-sky-600 transition-colors" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full h-16 pl-14 pr-14 bg-white border border-blue-100 rounded-2xl focus:border-sky-600 focus:ring-4 focus:ring-sky-50 outline-none transition-all font-semibold text-slate-700 placeholder:text-slate-300 shadow-sm"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-5 flex items-center text-sky-300 hover:text-sky-600 transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="bg-rose-50 border border-rose-100 text-rose-600 p-4 rounded-xl text-xs font-bold flex items-center gap-3 animate-in fade-in slide-in-from-top-1">
                  <div className="w-2 h-2 bg-rose-500 rounded-full animate-pulse" />
                  {error}
                </div>
              )}

              <div className="flex items-center justify-between px-1">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <div
                    className={`w-5 h-5 rounded-lg border-2 transition-all flex items-center justify-center ${rememberMe ? "bg-sky-600 border-sky-600 shadow-lg shadow-sky-100" : "border-blue-100 group-hover:border-sky-300"}`}
                  >
                    {rememberMe && (
                      <div className="w-1.5 h-1.5 bg-white rounded-full" />
                    )}
                  </div>
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="hidden"
                  />
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                    Keep Session Active
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-16 bg-sky-600 hover:bg-sky-700 text-white rounded-[1.25rem] font-bold text-lg shadow-2xl shadow-sky-100 transition-all active:scale-[0.98] flex items-center justify-center gap-3 group disabled:opacity-70"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-white/40 rounded-full animate-bounce" />
                    <div className="w-2 h-2 bg-white/40 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <div className="w-2 h-2 bg-white/40 rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                ) : (
                  <>
                    <span>Unlock Workspace</span>
                    <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="p-8 border-t border-blue-50 text-center bg-white">
            <div className="flex items-center justify-center gap-2 text-sky-200 mb-2">
              <ShieldCheck className="w-4 h-4" />
              <span className="text-[10px] font-bold uppercase tracking-widest">
                256-bit Encrypted Workspace
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* System Legal Footer */}
      <div className="absolute bottom-8 w-full text-center">
        <p className="text-sky-500 text-[10px] font-bold uppercase tracking-[0.4em]">
          HospEase v2.4 Professional Healthcare Systems
        </p>
      </div>
    </div>
  );
}
