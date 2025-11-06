// src/verifyotp.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const VerifyOtp = () => {
  const [otp, setOtp] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false); // Loading state for button
  const navigate = useNavigate();

  // Get pending email from localStorage
  useEffect(() => {
    const storedEmail = localStorage.getItem("pendingEmail");
    if (storedEmail) {
      setEmail(storedEmail);
    } else {
      alert("Missing signup data. Please sign up again.");
      navigate("/signup");
    }
  }, [navigate]);

  // Handle OTP verification
  const handleVerifyOtp = async () => {
    if (!otp.trim()) {
      alert("Please enter the OTP.");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post("http://localhost:8000/verify", {
        email,
        otp: otp.trim(),
      });

      if (response.data.message === "Email verification successful.") {
        alert("Verification successful! Please login.");
        localStorage.removeItem("pendingEmail"); // remove pending email
        navigate("/login");
      } else {
        alert(response.data.message);
      }
    } catch (err) {
      alert(err.response?.data?.detail || "OTP verification failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-indigo-50 to-blue-100 flex items-center justify-center px-4">
      <div className="bg-white shadow-2xl rounded-2xl p-10 w-full max-w-md">
        <h2 className="text-3xl font-bold text-center text-indigo-700 mb-6">
          Verify OTP
        </h2>

        <input
          type="text"
          name="otp"
          autoComplete="one-time-code"
          placeholder="Enter OTP"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          className="w-full p-3 mb-6 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />

        <button
          onClick={handleVerifyOtp}
          disabled={loading}
          className={`w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl transition duration-300 ${
            loading ? "opacity-50 cursor-not-allowed" : ""
          }`}
        >
          {loading ? "Verifying..." : "Verify OTP"}
        </button>
      </div>
    </div>
  );
};

export default VerifyOtp;
