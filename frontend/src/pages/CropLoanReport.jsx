// CropLoanReport.jsx
import React, { useEffect, useState } from "react";
import api from "../api/api";

const number = (n) => new Intl.NumberFormat("en-IN").format(Math.round(n || 0));
const datefmt = (d) => d ? new Date(d).toLocaleDateString() : "-";

const CropLoanReport = () => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(()=>{ load(); }, []);
  const load = async () => {
    try {
      setLoading(true);
      const res = await api.get("/farmers/interest/summary");
      setRows(res.data);
      setError("");
    } catch (e) {
      setError(e.response?.data?.message || e.message || "Failed to load");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>Crop Loan Interest Summary</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      {loading ? (
        <div className="card">Loading...</div>
      ) : (
        <div style={{overflowX:"auto"}}>
          <table className="table">
            <thead>
              <tr>
                <th>Farmer</th>
                <th>Crop</th>
                <th>Principal (₹)</th>
                <th>Concessional %</th>
                <th>Prompt Incentive %</th>
                <th>Normal %</th>
                <th>Disbursed</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Overdue</th>
                <th>Effective %</th>
                <th>Interest Accrued (₹)</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(r => (
                <tr key={r._id}>
                  <td>{r.name}</td>
                  <td>{r.crop}</td>
                  <td>{number(r.principal)}</td>
                  <td>{r.concessionalRate}%</td>
                  <td>{r.incentive}%</td>
                  <td>{r.normalRate}%</td>
                  <td>{datefmt(r.disbursedAt)}</td>
                  <td>{datefmt(r.dueDate)}</td>
                  <td>{r.status}</td>
                  <td>{r.isOverdue ? "Yes" : "No"}</td>
                  <td>{r.effectiveRate}%</td>
                  <td>{number(r.interestAccrued)}</td>
                  <td>{r.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default CropLoanReport;
