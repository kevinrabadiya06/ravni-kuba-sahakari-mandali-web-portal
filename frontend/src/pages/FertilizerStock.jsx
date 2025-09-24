import { useState, useEffect } from "react";
import api from "../api/api";

const FertilizerStock = () => {
  const [fertilizers, setFertilizers] = useState([]);
  const [me, setMe] = useState(null);
  const [form, setForm] = useState({ name: "", quantity: "", rate: "" });

  useEffect(() => {
    fetchInitial();
  }, []);

  const fetchInitial = async () => {
    const [profileRes, stockRes] = await Promise.all([
      api.get("/profile"),
      api.get("/fertilizers"),
    ]);
    setMe(profileRes.data);
    setFertilizers(stockRes.data);
  };

  const submit = async (e) => {
    e.preventDefault();
    try {
      const payload = { name: form.name.trim(), quantity: Number(form.quantity), rate: Number(form.rate) };
      await api.post("/fertilizers", payload);
      setForm({ name: "", quantity: "", rate: "" });
      const res = await api.get("/fertilizers");
      setFertilizers(res.data);
      alert("Stock updated");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update stock");
    }
  };

  return (
    <div>
      <h2>Fertilizer Stock</h2>

      {me?.role === "admin" && (
        <div className="card" style={{ marginBottom: 16 }}>
          <h3>Add / Replenish Stock</h3>
          <form onSubmit={submit} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr auto", gap: 8 }}>
            <input className="input" placeholder="Fertilizer name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required />
            <input className="input" placeholder="Quantity" type="number" min="0" value={form.quantity} onChange={e=>setForm({...form,quantity:e.target.value})} required />
            <input className="input" placeholder="Rate" type="number" min="0" value={form.rate} onChange={e=>setForm({...form,rate:e.target.value})} required />
            <button className="btn btn-primary" type="submit">Save</button>
          </form>
        </div>
      )}

      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Quantity</th>
            <th>Rate</th>
          </tr>
        </thead>
        <tbody>
          {fertilizers.map(f => (
            <tr key={f._id}>
              <td>{f.name}</td>
              <td>{f.quantity}</td>
              <td>₹{f.rate}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default FertilizerStock;
