import React, { useState } from "react";
import API from "../api/api";

export default function Login({ onLogin }) {
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post("/auth/login", { mobile, password });
      localStorage.setItem("token", res.data.token);
      const mustChange = res.data?.user?.forcePasswordChange;
      localStorage.setItem("mustChangePassword", mustChange ? "1" : "0");
      if (mustChange) {
        window.location.href = "/profile";
      } else {
        window.location.href = "/";
      }
    } catch (err) {
      alert(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="bg-cover bg-hero page page-overlay auth-wrap">
      <div className="auth-card">
        <div className="auth-title"><span className="brand-badge">🌿</span> Ravni Kuba Sahakari Mandali</div>
        <h2 style={{marginBottom:8}}>Login</h2>
        <input className="input" placeholder="Mobile" value={mobile} onChange={e=>setMobile(e.target.value)} />
        <div style={{height:8}}/>
        <input className="input" placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <div className="auth-actions">
          <button className="btn btn-primary" onClick={submit}>Login</button>
        </div>
      </div>
    </div>
  );
}
