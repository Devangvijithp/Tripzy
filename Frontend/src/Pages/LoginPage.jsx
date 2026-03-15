import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../Css/Login.css";

export default function LoginPage() {

  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user && user.role) {
      if (user.role === 'admin') {
        window.location.href = '/admin/dashboard';
      } else if (user.role === 'operator') {
        window.location.href = '/carrier/dashboard';
      } else {
        window.location.href = '/';
      }
    }
  }, [navigate]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    try {

      const res = await axios.post(
        "http://localhost:5000/api/auth/login",
        {
          email,
          password
        }
      );

      const user = res.data.user;

      // store user in localStorage
      localStorage.setItem("user", JSON.stringify(user));

      alert("Login successful");

      // redirect based on role
      if (user.role === "admin") {
        window.location.href = "/admin/dashboard";
      } else if (user.role === "operator") {
        window.location.href = "/carrier/dashboard";
      } else {
        window.location.href = "/";
      }

    } catch (error) {

      alert("Invalid email or password");

    }
  };

  return (

    <div className="login-container">

      {/* LEFT SIDE IMAGE */}
      <div className="login-left">

        <div className="quote-box">

          <p>
            "I booked a last-minute flight to Bali for less than my monthly coffee budget. Unreal."
          </p>

          <div className="quote-user">

            <img
              src="https://i.pravatar.cc/40"
              alt="user"
            />

            <div>
              <h4>Sarah Jenkins</h4>
              <span>Digital Nomad</span>
            </div>

          </div>

        </div>

      </div>


      {/* RIGHT LOGIN FORM */}
      <div className="login-right">

        <h1 className="logo">⚡ TRIP.ZN</h1>

        <h2>Welcome back 👋</h2>

        <p className="subtitle">
          Ready for your next adventure?
        </p>


        <form className="login-form" onSubmit={handleLogin}>

          {/* EMAIL */}
          <label>Email Address</label>

          <input
            type="email"
            placeholder="sarah@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          {/* PASSWORD */}
          <label>Password</label>

          <input
            type="password"
            placeholder="********"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {/* OPTIONS */}
          <div className="login-options">

            <label>
              <input type="checkbox" />
              Remember me
            </label>

            <span className="forgot">
              Forgot Password?
            </span>

          </div>


          {/* LOGIN BUTTON */}
          <button className="login-btn">
            LOG IN
          </button>

          {/* REGISTER LINK */}
          <p className="signup-text">

            Don't have an account?

            <span
              onClick={() => navigate("/register")}
              style={{ cursor: "pointer" }}
            >
              Join the Club
            </span>

          </p>

        </form>

      </div>

    </div>
  );
}