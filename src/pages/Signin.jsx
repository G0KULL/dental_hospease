import React, { useState, useEffect } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import HospO from "../assets/hosp.png";
import { startExpirationTimer } from "../utils/setupInterceptors";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  // Password reset flow states
  const [resetStep, setResetStep] = useState(0); // 0: login, 1: email, 2: otp, 3: new password
  const [resetEmail, setResetEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const [resetMessage, setResetMessage] = useState("");
  const [countdown, setCountdown] = useState(0);

  const navigate = useNavigate();
  const API_BASE = import.meta.env.VITE_API_BASE;

  // Load saved credentials on component mount
  useEffect(() => {
    const savedEmail = localStorage.getItem("savedEmail");
    const savedPassword = localStorage.getItem("savedPassword");

    if (savedEmail && savedPassword) {
      setEmail(savedEmail);
      setPassword(savedPassword);
      setRememberMe(true);
    }
  }, []);

  // Countdown timer for resend OTP
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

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
        setError(errData.detail);
        return;
      }

      const data = await res.json();

      // Handle Remember Password
      if (rememberMe) {
        localStorage.setItem("savedEmail", email);
        localStorage.setItem("savedPassword", password);
      } else {
        localStorage.removeItem("savedEmail");
        localStorage.removeItem("savedPassword");
      }

      // Store token and user info
      localStorage.setItem("token", data.access_token);
      localStorage.setItem("role", data.role);
      localStorage.setItem("company_id", data.company_id);
      localStorage.setItem("user_name", data.name);
      localStorage.setItem("user_id", data.user_id);
      localStorage.setItem("user_photo", data.photo || "");

      // Start the auto-logout timer
      startExpirationTimer();

      // Fetch company name if company_id exists
      if (data.company_id) {
        try {
          const companyRes = await fetch(
            `${API_BASE}/companies/${data.company_id}`,
            {
              headers: { Authorization: `Bearer ${data.access_token}` },
            },
          );
          if (companyRes.ok) {
            const companyData = await companyRes.json();
            localStorage.setItem("company_name", companyData.name);
          }
        } catch (err) {
          console.warn("Could not fetch company name:", err);
        }
      }

      // Navigate to home
      navigate("/home");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Step 1: Send OTP to email
  const handleSendOTP = async (e) => {
    e.preventDefault();
    setResetLoading(true);
    setResetMessage("");

    try {
      const res = await fetch(`${API_BASE}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resetEmail }),
      });

      const data = await res.json();

      if (res.ok) {
        setResetMessage("OTP has been sent to your email!");
        setCountdown(60); // 60 seconds countdown
        setTimeout(() => {
          setResetStep(2); // Move to OTP verification step
          setResetMessage("");
        }, 2000);
      } else {
        setResetMessage(data.detail || "Failed to send OTP");
      }
    } catch (err) {
      setResetMessage("An error occurred. Please try again.");
    } finally {
      setResetLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setResetLoading(true);
    setResetMessage("");

    try {
      const res = await fetch(`${API_BASE}/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resetEmail, otp }),
      });

      const data = await res.json();

      if (res.ok) {
        setResetMessage("OTP verified successfully!");
        setTimeout(() => {
          setResetStep(3); // Move to reset password step
          setResetMessage("");
        }, 1500);
      } else {
        setResetMessage(data.detail || "Invalid OTP");
      }
    } catch (err) {
      setResetMessage("An error occurred. Please try again.");
    } finally {
      setResetLoading(false);
    }
  };

  // Step 3: Reset Password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setResetMessage("");

    // Validation
    if (newPassword.length < 8) {
      setResetMessage("Password must be at least 8 characters long");
      return;
    }

    if (newPassword !== confirmPassword) {
      setResetMessage("Passwords do not match");
      return;
    }

    setResetLoading(true);

    try {
      const res = await fetch(`${API_BASE}/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resetEmail, new_password: newPassword }),
      });

      const data = await res.json();

      if (res.ok) {
        setResetMessage("Password reset successfully!");
        setTimeout(() => {
          // Reset all states and go back to login
          setResetStep(0);
          setResetEmail("");
          setOtp("");
          setNewPassword("");
          setConfirmPassword("");
          setResetMessage("");
        }, 2000);
      } else {
        setResetMessage(data.detail || "Failed to reset password");
      }
    } catch (err) {
      setResetMessage("An error occurred. Please try again.");
    } finally {
      setResetLoading(false);
    }
  };

  // Resend OTP
  const handleResendOTP = async () => {
    setResetLoading(true);
    setResetMessage("");

    try {
      const res = await fetch(`${API_BASE}/auth/resend-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resetEmail }),
      });

      const data = await res.json();

      if (res.ok) {
        setResetMessage("OTP has been resent!");
        setCountdown(60);
        setTimeout(() => setResetMessage(""), 2000);
      } else {
        setResetMessage(data.detail || "Failed to resend OTP");
      }
    } catch (err) {
      setResetMessage("An error occurred. Please try again.");
    } finally {
      setResetLoading(false);
    }
  };

  const handleCancelReset = () => {
    setResetStep(0);
    setResetEmail("");
    setOtp("");
    setNewPassword("");
    setConfirmPassword("");
    setResetMessage("");
    setCountdown(0);
  };

  // Render Step 1: Enter Email
  if (resetStep === 1) {
    return (
      <div
        className="min-h-screen flex items-center justify-center bg-cover bg-center relative"
        style={{ backgroundImage: "url('/icons/loginbg.jpg')" }}
      >
        <div className="absolute inset-0 bg-black/50"></div>

        <div className="relative md:w-[690px] sm:w-[590px] z-10 bg-[#6D94C5] backdrop-blur-md rounded-2xl shadow-lg p-8">
          <h1 className="text-base sm:text-lg md:text-3xl lg:text-[32px] font-kinghood text-black flex justify-center items-center">
            <span>H</span>
            <img
              src={HospO}
              alt="o"
              className="w-5 h-3 sm:w-5 sm:h-5 md:w-6 md:h-6 lg:w-7 lg:h-7 object-contain"
            />
            <span>sp</span>
            <span>Ease</span>
          </h1>

          <h2 className="text-[48px] p-4 text-center mb-6 text-white">
            RESET PASSWORD
          </h2>

          <p className="text-center text-white mb-6 text-lg">
            Enter your email address and we'll send you an OTP to reset your
            password.
          </p>

          <form className="space-y-8" onSubmit={handleSendOTP}>
            <div>
              <input
                type="email"
                placeholder="Enter your email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                className="w-full h-[64px] px-4 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
                required
              />
            </div>

            {resetMessage && (
              <p
                className={`text-center text-lg font-semibold ${
                  resetMessage.includes("sent") ||
                  resetMessage.includes("successfully")
                    ? "text-green-200"
                    : "text-red-200"
                }`}
              >
                {resetMessage}
              </p>
            )}

            <div className="flex items-center justify-center gap-4">
              <button
                type="submit"
                disabled={resetLoading}
                className="h-[48px] text-2xl px-10 bg-black text-white rounded-full font-semibold disabled:opacity-70 hover:bg-gray-800"
              >
                {resetLoading ? "Sending..." : "SEND OTP"}
              </button>

              <button
                type="button"
                onClick={handleCancelReset}
                className="h-[48px] text-2xl px-10 bg-gray-600 text-white rounded-full font-semibold hover:bg-gray-700"
              >
                CANCEL
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Render Step 2: Verify OTP
  if (resetStep === 2) {
    return (
      <div
        className="min-h-screen flex items-center justify-center bg-cover bg-center relative"
        style={{ backgroundImage: "url('/icons/loginbg.jpg')" }}
      >
        <div className="absolute inset-0 bg-black/50"></div>

        <div className="relative md:w-[690px] sm:w-[590px] z-10 bg-[#6D94C5] backdrop-blur-md rounded-2xl shadow-lg p-8">
          <h1 className="text-base sm:text-lg md:text-3xl lg:text-[32px] font-kinghood text-black flex justify-center items-center">
            <span>H</span>
            <img
              src={HospO}
              alt="o"
              className="w-5 h-3 sm:w-5 sm:h-5 md:w-6 md:h-6 lg:w-7 lg:h-7 object-contain"
            />
            <span>sp</span>
            <span>Ease</span>
          </h1>

          <h2 className="text-[48px] p-4 text-center mb-6 text-white">
            VERIFY OTP
          </h2>

          <p className="text-center text-white mb-6 text-lg">
            Enter the 6-digit OTP sent to {resetEmail}
          </p>

          <form className="space-y-8" onSubmit={handleVerifyOTP}>
            <div>
              <input
                type="text"
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                className="w-full h-[64px] px-4 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 text-center text-2xl tracking-widest"
                maxLength={6}
                required
              />
            </div>

            {resetMessage && (
              <p
                className={`text-center text-lg font-semibold ${
                  resetMessage.includes("successfully") ||
                  resetMessage.includes("resent")
                    ? "text-green-200"
                    : "text-red-200"
                }`}
              >
                {resetMessage}
              </p>
            )}

            <div className="text-center">
              {countdown > 0 ? (
                <p className="text-white text-sm">
                  Resend OTP in {countdown} seconds
                </p>
              ) : (
                <button
                  type="button"
                  onClick={handleResendOTP}
                  disabled={resetLoading}
                  className="text-white text-sm hover:underline disabled:opacity-50"
                >
                  Didn't receive OTP? Resend
                </button>
              )}
            </div>

            <div className="flex items-center justify-center gap-4">
              <button
                type="submit"
                disabled={resetLoading || otp.length !== 6}
                className="h-[48px] text-2xl px-10 bg-black text-white rounded-full font-semibold disabled:opacity-70 hover:bg-gray-800"
              >
                {resetLoading ? "Verifying..." : "VERIFY OTP"}
              </button>

              <button
                type="button"
                onClick={handleCancelReset}
                className="h-[48px] text-2xl px-10 bg-gray-600 text-white rounded-full font-semibold hover:bg-gray-700"
              >
                CANCEL
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Render Step 3: Reset Password
  if (resetStep === 3) {
    return (
      <div
        className="min-h-screen flex items-center justify-center bg-cover bg-center relative"
        style={{ backgroundImage: "url('/icons/loginbg.jpg')" }}
      >
        <div className="absolute inset-0 bg-black/50"></div>

        <div className="relative md:w-[690px] sm:w-[590px] z-10 bg-[#6D94C5] backdrop-blur-md rounded-2xl shadow-lg p-8">
          <h1 className="text-base sm:text-lg md:text-3xl lg:text-[32px] font-kinghood text-black flex justify-center items-center">
            <span>H</span>
            <img
              src={HospO}
              alt="o"
              className="w-5 h-3 sm:w-5 sm:h-5 md:w-6 md:h-6 lg:w-7 lg:h-7 object-contain"
            />
            <span>sp</span>
            <span>Ease</span>
          </h1>

          <h2 className="text-[48px] p-4 text-center mb-6 text-white">
            NEW PASSWORD
          </h2>

          <form className="space-y-8" onSubmit={handleResetPassword}>
            <div className="relative">
              <input
                type={showNewPassword ? "text" : "password"}
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full h-[64px] px-4 pr-12 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
                required
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700"
              >
                {showNewPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full h-[64px] px-4 pr-12 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700"
              >
                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            {resetMessage && (
              <p
                className={`text-center text-lg font-semibold ${
                  resetMessage.includes("successfully")
                    ? "text-green-200"
                    : "text-red-200"
                }`}
              >
                {resetMessage}
              </p>
            )}

            <div className="flex items-center justify-center gap-4">
              <button
                type="submit"
                disabled={resetLoading}
                className="h-[48px] text-2xl px-10 bg-black text-white rounded-full font-semibold disabled:opacity-70 hover:bg-gray-800"
              >
                {resetLoading ? "Resetting..." : "RESET PASSWORD"}
              </button>

              <button
                type="button"
                onClick={handleCancelReset}
                className="h-[48px] text-2xl px-10 bg-gray-600 text-white rounded-full font-semibold hover:bg-gray-700"
              >
                CANCEL
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Render Main Login Form (Step 0)
  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center relative"
      style={{ backgroundImage: "url('/icons/loginbg.jpg')" }}
    >
      <div className="absolute inset-0 bg-black/50"></div>

      <div className="relative w-full max-w-[90%] sm:max-w-[590px] md:max-w-[690px] z-10 bg-[#6D94C5]/80 backdrop-blur-md rounded-2xl shadow-2xl p-6 sm:p-8 min-h-[500px]">
        <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-[32px] font-kinghood text-black flex justify-center items-center mb-4">
          <span>H</span>
          <img
            src={HospO}
            alt="o"
            className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 object-contain"
          />
          <span>sp</span>
          <span>Ease</span>
        </h1>

        <h2 className="text-4xl sm:text-5xl md:text-[64px] font-bold text-center mb-8 text-white">
          SIGN IN
        </h2>

        <form className="space-y-6 sm:space-y-8" onSubmit={handleSubmit}>
          <div>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-14 sm:h-[64px] px-6 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 text-lg"
              required
            />
          </div>

          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-14 sm:h-[64px] px-6 pr-12 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 text-lg"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-4 flex items-center text-gray-500 hover:text-gray-700"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          {error && (
            <p className="text-red-100 text-center text-base sm:text-lg font-semibold bg-red-500/20 py-2 rounded-lg">
              {error}
            </p>
          )}

          <div className="flex flex-col sm:flex-row items-center gap-4 sm:justify-between px-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto h-12 sm:h-[48px] text-xl sm:text-2xl md:text-3xl px-10 sm:px-14 bg-black text-white rounded-full font-semibold disabled:opacity-70 hover:bg-gray-800 transition-colors shadow-lg"
            >
              {loading ? "Logging in..." : "LOGIN"}
            </button>

            <label className="flex items-center text-base sm:text-lg cursor-pointer text-white">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="mr-2 h-4 w-4 text-blue-700 rounded"
              />
              Remember Password
            </label>
          </div>
        </form>

        <div className="mt-8 flex items-center justify-center text-base sm:text-lg">
          <button
            onClick={() => setResetStep(1)}
            className="hover:underline text-white font-medium cursor-pointer bg-transparent border-none"
          >
            Forgot Password?
          </button>
        </div>
      </div>
    </div>
  );
}
