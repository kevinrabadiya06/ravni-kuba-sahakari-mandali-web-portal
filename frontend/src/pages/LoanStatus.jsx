import React, { useEffect, useState } from "react";
import API from "../api";

export default function LoanStatus({ user }) {
  const [loans, setLoans] = useState([]);
  useEffect(()=>{ load(); }, []);
  const load = async ()=> {
    const res = await API.get("/loans", { headers: { Authorization: `Bearer ${user.token}` } });
    setLoans(res.data);
  };
  const update = async (id) => {
    const status = prompt("Enter new status (applied, approved, disbursed, closed, rejected)");
    if (!status) return;
    await API.put(`/loans/${id}/status`, { status }, { headers: { Authorization: `Bearer ${user.token}` } });
    load();
  };
  return (
    <div className="container">
      <h3>Loans</h3>
      {loans.map(l => (
        <div className="card" key={l._id}>
          <div>{l.farmerName} ({l.farmerMobile})</div>
          <div>Crop: {l.crop} • Amount: {l.loanAmount} • Status: {l.status}</div>
          <div style={{marginTop:8}}>
            <button className="btn" onClick={()=>update(l._id)}>Update Status</button>
          </div>
        </div>
      ))}
    </div>
  );
}
