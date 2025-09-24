import React, { useEffect, useState } from "react";
import API from "../api";

export default function AdminDashboard({ user }) {
  const [stock, setStock] = useState([]);
  const [name, setName] = useState("");
  const [qty, setQty] = useState(0);
  const [rate, setRate] = useState(0);

  useEffect(()=>{ load(); }, []);
  const load = async ()=>{
    const res = await API.get("/fertilizers", { headers: { Authorization: `Bearer ${user.token}` } });
    setStock(res.data);
  };

  const addStock = async ()=> {
    await API.post("/fertilizers", { name, quantity: Number(qty), rate: Number(rate) }, { headers: { Authorization: `Bearer ${user.token}` } });
    setName(""); setQty(0); setRate(0);
    load();
  };

  return (
    <div className="container">
      <h2>Admin Dashboard</h2>
      <div className="card">
        <h3>Add / Replenish Stock</h3>
        <input className="input" placeholder="Name" value={name} onChange={e=>setName(e.target.value)} />
        <div style={{height:8}}/>
        <input className="input" placeholder="Quantity" type="number" value={qty} onChange={e=>setQty(e.target.value)} />
        <div style={{height:8}}/>
        <input className="input" placeholder="Rate" type="number" value={rate} onChange={e=>setRate(e.target.value)} />
        <div style={{height:12}}/>
        <button className="btn btn-primary" onClick={addStock}>Add/Update</button>
      </div>

      <div className="card">
        <h3>Stock List</h3>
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
