import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(""); 
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // --- Client-side quick validations ---
    if (!/\S+@\S+\.\S+/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 4) {
      setError("Password must be at least 4 characters long.");
      return;
    }

    try {
      const res = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/login`, {
        email,
        password,
      });

      // Save token and user info
      sessionStorage.setItem("token", res.data.token);
      sessionStorage.setItem("user", JSON.stringify(res.data.user));

      navigate("/Workspace");
    } catch (err) {
      console.error("Login error response:", err.response?.data, "status:", err.response?.status);

      if (err.response) {
        const data = err.response.data || {};
        const serverMsg =
          data.message ||
          data.error ||
          (Array.isArray(data.errors) && data.errors[0]?.msg) ||
          null;

        if (serverMsg) {
          setError(serverMsg);
          return;
        }

        switch (err.response.status) {
          case 400:
            setError("Invalid request. Please check your input.");
            break;
          case 401:
            setError("Incorrect password. Please try again.");
            break;
          case 404:
            setError("User not found. Please register first.");
            break;
          default:
            setError("Login failed. Please try again.");
        }
      } else if (err.request) {
        setError("No response from server. Check your network or server status.");
      } else {
        setError("An unexpected error occurred. Please try again.");
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900">
      <div className="bg-white shadow-lg rounded-xl p-8 w-full max-w-md">
        <div className="text-center mb-6">
          <img src="/postmanicon.png" alt="Postman Clone" className="mx-auto w-14 h-14" />
          <h2 className="mt-2 font-bold text-2xl">Postman Clone</h2>
          <p className="text-gray-600">Welcome back! Sign in to continue.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="email" className="block font-semibold mb-1">Email</label>
            <input
              id="email"
              type="email"
              className="w-full border rounded px-3 py-2"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mb-6">
            <label htmlFor="password" className="block font-semibold mb-1">Password</label>
            <input
              id="password"
              type="password"
              className="w-full border rounded px-3 py-2"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <p className="text-red-500 mb-4 text-center">{error}</p>}

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-orange-400 to-orange-500 text-white font-bold py-2 rounded hover:from-orange-600"
          >
            Login
          </button>
        </form>

        <p className="mt-4 text-center">
          Don’t have an account?{" "}
          <a href="/register" className="text-blue-600 hover:underline">
            Register
          </a>
        </p>
      </div>
    </div>
  );
};

export default Login;
