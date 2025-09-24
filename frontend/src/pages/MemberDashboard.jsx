import React, { useEffect, useState } from "react";
import API from "../api";

export default function MemberDashboard({ user }) {
  const [stock, setStock] = useState([]);
  useEffect(()=>{ load(); }, []);
  const load = async ()=> {
    const res = await API.get("/fertilizers", { headers: { Authorization: `Bearer ${user.token}` } });
    setStock(res.data);
  };
  return (
    <div className="container">
      <h2>Member Dashboard</h2>
      <div className="card">
        <h3>Stock</h3>
        <table className="table">
          <thead><tr><th>Name</th><th>Qty</th><th>Rate</th></tr></thead>
          <tbody>
            {stock.map(s=> <tr key={s._id}><td>{s.name}</td><td>{s.quantity}</td><td>{s.rate}</td></tr>)}
          </tbody>
        </table>
      </div>
    </div>
  );
}
