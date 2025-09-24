import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/api";

export default function Navbar() {
  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/profile").then(r => setUser(r.data)).catch(() => {});
  }, []);

  const onLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="navbar">
      <div style={{display:"flex",alignItems:"center",gap:10}}>
        <div className="dropdown">
          <button className="btn btn-primary" onClick={() => setOpen(v=>!v)}>Menu ▾</button>
          {open && (
            <div className="dropdown-menu">
              <Link to="/" onClick={()=>setOpen(false)}>Dashboard</Link>
              <Link to="/fertilizer" onClick={()=>setOpen(false)}>Stock</Link>
              <Link to="/sell-fertilizer" onClick={()=>setOpen(false)}>Sell Fertilizer</Link>
              <Link to="/sales-history" onClick={()=>setOpen(false)}>Sales History</Link>
              <Link to="/farmers" onClick={()=>setOpen(false)}>Loans</Link>
              <Link to="/members" onClick={()=>setOpen(false)}>Members</Link>
              <Link to="/reports" onClick={()=>setOpen(false)}>Reports</Link>
              <Link to="/reports/selling" onClick={()=>setOpen(false)}>Selling Report</Link>
              <Link to="/reports/crop-loan" onClick={()=>setOpen(false)}>Crop Loan Report</Link>
              <Link to="/insights" onClick={()=>setOpen(false)}>Insights</Link>
              <Link to="/profile" onClick={()=>setOpen(false)}>Profile</Link>
              <button className="btn btn-danger" style={{marginTop:6}} onClick={()=>{ setOpen(false); onLogout(); }}>Logout</button>
            </div>
          )}
        </div>
        <div className="brand" style={{fontSize:22}}>
          <div className="brand-badge">🌿</div>
          Ravni Kuba Sahakari Mandali
        </div>
      </div>
      <div className="nav" style={{ display: "flex", gap: 8, alignItems: "center", position:"relative" }}>
        <div className="small">{user?.name || user?.mobile}</div>
        <Link to="/profile" className="btn">Profile</Link>
        <button className="btn btn-danger" onClick={onLogout}>Logout</button>
      </div>
    </div>
  );
}
