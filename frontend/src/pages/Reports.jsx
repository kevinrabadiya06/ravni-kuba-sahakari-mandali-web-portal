import { useEffect, useState } from "react";
import api from "../api/api";

const Reports = () => {
  const [sales, setSales] = useState([]);
  const [farmers, setFarmers] = useState([]);
  const [me, setMe] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const meRes = await api.get("/profile");
        setMe(meRes.data);
        const [sRes, fRes] = await Promise.all([
          api.get("/sales"),
          api.get("/farmers")
        ]);
        setSales(sRes.data);
        setFarmers(fRes.data);
      } catch (e) {
        if (e.response?.status === 401) {
          alert("Session expired. Please login again.");
          localStorage.removeItem("token");
          window.location.href = "/login";
        }
      }
    };
    load();
  }, []);

  const download = async (type) => {
    try {
      const res = await api.get(`/reports/${type}`, { responseType: "blob" });
      const blob = new Blob([res.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = `${type}_report.pdf`; document.body.appendChild(a); a.click(); a.remove(); window.URL.revokeObjectURL(url);
    } catch (e) {
      if (e.response?.status === 401) {
        alert("Session expired or not authorized. Please login as admin.");
        localStorage.removeItem("token");
        window.location.href = "/login";
      } else {
        alert(e.response?.data?.message || "Failed");
      }
    }
  };

  const grand = sales.reduce((sum, s) => sum + (s.totalAmount || s.items.reduce((t,i)=>t+i.amount,0)), 0);

  return (
    <div className="card">
      <div className="report-toolbar">
        <div>
          <div className="section-title">Reports</div>
          <div className="report-meta">Sales: {sales.length} • Farmers: {farmers.length}</div>
        </div>
        <div style={{display:"flex",gap:8}}>
          {me?.role === "admin" && (
            <>
              <button className="btn btn-primary" onClick={() => download("selling")}>Download Selling PDF</button>
              <button className="btn btn-primary" onClick={() => download("croploan")}>Download Crop Loan PDF</button>
              <a className="btn" href="/insights">Open Insights</a>
            </>
          )}
        </div>
      </div>

      <div className="card" style={{marginTop:12}}>
        <div className="section-title">Selling Report (Preview)</div>
        <table className="table">
          <thead>
            <tr>
              <th>Member</th>
              <th>Fertilizer</th>
              <th>Qty</th>
              <th>Rate</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            {sales.flatMap(s => s.items.map(i => (
              <tr key={`${s._id}-${i.fertilizer}`}>
                <td>{s.member?.name || '-'}</td>
                <td>{i.name}</td>
                <td>{i.qty}</td>
                <td>₹{i.rate}</td>
                <td>₹{i.amount}</td>
              </tr>
            )))}
          </tbody>
        </table>
        <div style={{marginTop:8}} className="report-total">Grand Total: ₹{grand}</div>
      </div>

      <div className="card" style={{marginTop:12}}>
        <div className="section-title">Crop Loan Report (Preview)</div>
        <table className="table">
          <thead>
            <tr>
              <th>Farmer</th>
              <th>Crop</th>
              <th>Loan Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {farmers.map(f => (
              <tr key={f._id}>
                <td>{f.name}</td>
                <td>{f.crop}</td>
                <td>₹{f.loanAmount}</td>
                <td>{f.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Reports;
