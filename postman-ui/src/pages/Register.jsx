import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const Register = () => {
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
    role: "user",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(""); // Clear error on typing
    setSuccess("");
  };

  // Password validation function
  const validatePassword = (password) => {
    const errors = [];
    
    if (!/\d/.test(password)) {
      errors.push("Password must contain at least one number.");
    }
    if (!/[A-Z]/.test(password)) {
      errors.push("Password must contain at least one uppercase letter.");
    }
    if (password.length < 6) {
      errors.push("Password must be at least 6 characters.");
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // --- Client-side password validation ---
    const passwordErrors = validatePassword(formData.password);
    if (passwordErrors.length > 0) {
      setError(passwordErrors.join(" "));
      return; // Stop submission
    }

    try {
      const res = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/signup`, formData);
      setSuccess("Registration successful! Redirecting to login...");
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      const message =
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Registration failed. Please try again.";
      setError(message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900">
      <div className="bg-white shadow-lg rounded-xl p-8 w-full max-w-md">
        <div className="text-center mb-6">
          <img src="/postmanicon.png" alt="Postman Clone" className="mx-auto w-14 h-14" />
          <h2 className="mt-2 font-bold text-2xl">Join Postman Clone</h2>
          <p className="text-gray-600">Create Account and start Exploring!</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="full_name" className="block font-semibold mb-1">Full Name</label>
            <input
              id="full_name"
              type="text"
              name="full_name"
              className="w-full border rounded px-3 py-2"
              placeholder="Enter your name"
              value={formData.full_name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-4">
            <label htmlFor="email" className="block font-semibold mb-1">Email</label>
            <input
              id="email"
              type="email"
              name="email"
              className="w-full border rounded px-3 py-2"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-4">
            <label htmlFor="password" className="block font-semibold mb-1">Password</label>
            <input
              id="password"
              type="password"
              name="password"
              className="w-full border rounded px-3 py-2"
              placeholder="Create a password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-6">
            <label htmlFor="role" className="block font-semibold mb-1">Role</label>
            <select
              id="role"
              name="role"
              className="w-full border rounded px-3 py-2"
              value={formData.role}
              onChange={handleChange}
            >
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          {error && <p className="text-red-500 mb-4 text-center">{error}</p>}
          {success && <p className="text-green-500 mb-4 text-center">{success}</p>}

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-orange-400 to-orange-500 text-white font-bold py-2 rounded hover:from-orange-600"
          >
            Register
          </button>
        </form>

        <p className="mt-4 text-center">
          Already have an account?{" "}
          <a href="/login" className="text-blue-600 hover:underline">
            Login
          </a>
        </p>
      </div>
    </div>
  );
};

export default Register;
