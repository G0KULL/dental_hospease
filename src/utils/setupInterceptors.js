import axios from "axios";

export const handleLogout = () => {
  // List of keys to clear on logout
  const keysToRemove = [
    "token",
    "role",
    "company_id",
    "company_name",
    "user_name",
    "user_id"
  ];
  
  keysToRemove.forEach(key => localStorage.removeItem(key));

  // Only redirect if not already on the login page
  if (window.location.pathname !== "/") {
    window.location.href = "/";
  }
};

export const setupInterceptors = () => {
  // Start the expiration timer immediately
  startExpirationTimer();

  // --- Axios Interceptor ---
  axios.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response && error.response.status === 401) {
        console.warn("Unauthorized access - logging out...");
        handleLogout();
      }
      return Promise.reject(error);
    }
  );

  // --- Fetch Interceptor (Monkey-patching) ---
  const originalFetch = window.fetch;
  window.fetch = async (...args) => {
    try {
      const response = await originalFetch(...args);
      if (response.status === 401) {
        console.warn("Unauthorized fetch - logging out...");
        handleLogout();
      }
      return response;
    } catch (error) {
      // For fetch, network errors don't necessarily mean expiration
      throw error;
    }
  };
};

// Helper to decode JWT without a library
const decodeToken = (token) => {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
};

export const startExpirationTimer = () => {
  const token = localStorage.getItem("token");
  if (!token) return;

  const decoded = decodeToken(token);
  if (!decoded || !decoded.exp) return;

  const expirationTime = decoded.exp * 1000;
  const currentTime = Date.now();
  const delay = expirationTime - currentTime;

  // Token expiration is synced to 1440 minutes (1 day) as per .env
  console.log(`Token expires in ${Math.round(delay / 1000 / 60)} minutes`);

  if (delay <= 0) {
    console.warn("Token already expired, logging out...");
    handleLogout();
  } else {
    // Set timer to log out when token actually expires
    setTimeout(() => {
      console.warn("Token expired proactively - logging out...");
      handleLogout();
    }, delay);
  }
};
