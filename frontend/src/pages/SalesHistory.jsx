import { useEffect, useState } from "react";
import api from "../api/api";

const SalesHistory = () => {
  const [sales, setSales] = useState([]);
  const [fertName, setFertName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  useEffect(() => {
    fetchSales();
  }, []);

  const fetchSales = async () => {
    const params = new URLSearchParams();
    if (fertName) params.set("fertilizerName", fertName);
    if (startDate) params.set("startDate", startDate);
    if (endDate) params.set("endDate", endDate);
    const res = await api.get(`/sales?${params.toString()}`);
    setSales(res.data);
  };

  return (
    <div className="card">
      <h2 style={{marginBottom:12}}>Sales History</h2>
      <div style={{display:"grid", gridTemplateColumns:"1fr 1fr 1fr auto", gap:8, marginBottom:12}}>
        <input className="input" placeholder="Fertilizer name" value={fertName} onChange={e=>setFertName(e.target.value)} />
        <input className="input" type="date" value={startDate} onChange={e=>setStartDate(e.target.value)} />
        <input className="input" type="date" value={endDate} onChange={e=>setEndDate(e.target.value)} />
        <button className="btn btn-primary" onClick={fetchSales}>Filter</button>
      </div>
      <table className="table">
        <thead>
          <tr>
            <th>Customer Name</th>
            <th>Fertilizer</th>
            <th>Quantity</th>
            <th>Total Amount</th>
            <th>Seller</th>
            <th>Selling Date</th>
          </tr>
        </thead>
        <tbody>
          {sales.map(s => s.items.map(item => (
            <tr key={item._id}>
              <td>{s.customerName || '-'}</td>
              <td>{item.name}</td>
              <td>{item.qty}</td>
              <td>₹{item.amount}</td>
              <td>{s.seller?.name || '-'}</td>
              <td>{new Date(s.completedAt).toLocaleString()}</td>
            </tr>
          )))}
        </tbody>
      </table>
    </div>
  );
};

export default SalesHistory;
