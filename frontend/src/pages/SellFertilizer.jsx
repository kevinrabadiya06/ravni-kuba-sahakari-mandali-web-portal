import { useState, useEffect } from "react";
import api from "../api/api";
import { toast } from "react-toastify";

const SellFertilizer = () => {
  const [fertilizers, setFertilizers] = useState([]);
  const [items, setItems] = useState([]);
  const [customerName, setCustomerName] = useState("");
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    api.get("/fertilizers").then(res => setFertilizers(res.data));
  }, []);

  const handleQtyChange = (id, qty) => {
    setItems(prev => {
      const exist = prev.find(i => i.fertilizerId === id);
      if (exist) {
        exist.qty = qty;
        return [...prev];
      }
      return [...prev, { fertilizerId: id, qty }];
    });
  };

  const submitSale = async () => {
    try {
      if (!customerName.trim()) {
        toast.error("Please enter customer name");
        return;
      }
      const res = await api.post("/sales", { items, customerName });
      toast.success("Sale completed successfully");
      // Clear form: reset items and inputs
      setCustomerName("");
      setItems([]);
      setFormKey(k => k + 1);
    } catch (err) {
      toast.error(err.response?.data?.message || "Error in sale");
    }
  };

  return (
    <div className="card">
      <h2>Sell Fertilizer</h2>
      <div style={{display:"grid", gridTemplateColumns:"2fr 1fr", gap:8, marginBottom:12}}>
        <input className="input" placeholder="Customer name" value={customerName} onChange={e=>setCustomerName(e.target.value)} />
      </div>
      <table className="table" key={formKey}>
        <thead>
          <tr>
            <th>Name</th>
            <th>Rate</th>
            <th>Qty</th>
          </tr>
        </thead>
        <tbody>
          {fertilizers.map(f => (
            <tr key={f._id}>
              <td>{f.name}</td>
              <td>₹{f.rate}</td>
              <td>
                <input
                  type="number"
                  min="0"
                  onChange={e => handleQtyChange(f._id, Number(e.target.value))}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{marginTop:12}}>
        <button className="btn btn-primary" onClick={submitSale}>Complete Sale</button>
      </div>
    </div>
  );
};

export default SellFertilizer;
