import { useEffect, useState } from "react";
import api from "../api/api";

const Farmers = () => {
  const [farmers, setFarmers] = useState([]);
  const [me, setMe] = useState(null);
  const [newFarmer, setNewFarmer] = useState({ name: "", mobile: "", crop: "", loanAmount: 0, totalAmountPay: 0, landAreaVigha: 0, dueDate: "", status: "pending" });
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    fetchAll();
  }, [statusFilter]);

  const fetchAll = async () => {
    const query = statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : "";
    const [meRes, listRes] = await Promise.all([
      api.get("/profile"),
      api.get(`/farmers${query}`),
    ]);
    setMe(meRes.data);
    setFarmers(listRes.data);
  };

  const addFarmer = async () => {
    await api.post("/farmers", newFarmer);
    fetchAll();
  };

  const updateLoan = async (id, status) => {
    await api.put(`/farmers/${id}`, { status });
    fetchAll();
  };

  return (
    <div>
      <h2>Farmers</h2>
      <div style={{display:"flex",gap:8,alignItems:"center",marginBottom:12,flexWrap:"wrap"}}>
        <label className="small">Filter by status</label>
        <select className="input" style={{maxWidth:220}} value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}>
          <option value="">All</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>
      {me?.role === "admin" && (
        <div className="card" style={{marginBottom:12}}>
          <h3>Add Farmer</h3>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr 1fr 1fr 1fr auto",gap:8}}>
            <input className="input" placeholder="Name" onChange={e => setNewFarmer({...newFarmer, name: e.target.value})}/>
            <input className="input" placeholder="Mobile" onChange={e => setNewFarmer({...newFarmer, mobile: e.target.value})}/>
            <input className="input" placeholder="Crop" onChange={e => setNewFarmer({...newFarmer, crop: e.target.value})}/>
            <input className="input" placeholder="Loan" type="number" onChange={e => setNewFarmer({...newFarmer, loanAmount: Number(e.target.value)})}/>
            <input className="input" placeholder="Total Amount Pay" type="number" onChange={e => setNewFarmer({...newFarmer, totalAmountPay: Number(e.target.value)})}/>
            <input className="input" placeholder="Land Area (Vigha)" type="number" onChange={e => setNewFarmer({...newFarmer, landAreaVigha: Number(e.target.value)})}/>
            <input className="input" placeholder="Due Date" type="date" onChange={e => setNewFarmer({...newFarmer, dueDate: e.target.value})}/>
            <button className="btn btn-primary" onClick={addFarmer}>Add Farmer</button>
          </div>
        </div>
      )}

      <div style={{overflowX:"auto"}}>
      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Mobile</th>
            <th>Crop</th>
            <th>Loan</th>
            <th>Total Pay</th>
            <th>Land (Vigha)</th>
            <th>Due Date</th>
            <th>Status</th>
            <th>Update Loan</th>
          </tr>
        </thead>
        <tbody>
          {farmers.map(f => (
            <tr key={f._id}>
              <td>{f.name}</td>
              <td>{f.mobile}</td>
              <td>{f.crop}</td>
              <td>₹{f.loanAmount}</td>
              <td>₹{f.totalAmountPay ?? f.loanAmount}</td>
              <td>{f.landAreaVigha || 0}</td>
              <td>{f.dueDate ? new Date(f.dueDate).toLocaleDateString() : '-'}</td>
              <td>{f.status}</td>
              <td>
                <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                  <button className="btn btn-primary" onClick={() => updateLoan(f._id, "approved")}>Approve</button>
                  <button className="btn btn-danger" onClick={() => updateLoan(f._id, "rejected")}>Reject</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
};

export default Farmers;
