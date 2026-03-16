import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Login.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    // Simulate login
    localStorage.setItem('isLoggedIn', 'true');
    navigate('/dashboard');
  };
   async function checkAccount(){
    const userData={
      email,
      password
     }
    const response = await fetch('http://localhost:5000/auth/login', {
        method: 'POST',
    headers: {
        'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData),
    }).then(response => response.json())
    .then(data => {
  console.log('Success:', data);

  if (data.access_token) {
    localStorage.setItem("isLoggedIn", "true");

    // store full object
    localStorage.setItem("user", JSON.stringify(data));

    // store email separately (easy access)
    localStorage.setItem("email", data.email);

    // store tokens
    localStorage.setItem("access_token", data.access_token);
    localStorage.setItem("refresh_token", data.refresh_token);

    navigate("/dashboard");
  } else {
    alert("❌ Invalid Login");
  }
})}

  return (
    <div className="login-page">
      <div className="login-card">
        <h2>Login to ContractIQ</h2>
        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <div className="password-input">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
          </div>
          <button type="submit" className="btn-primary" onClick={checkAccount}>Login</button>
        </form>
        <p>
          Don't have an account? <Link to="/signup">Create Account</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
