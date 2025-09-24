import React, { useEffect, useState } from "react";
import api from "../services/api";

const Sales = () => {
  const [sales, setSales] = useState([]);

  useEffect(() => {
    fetchSales();
  }, []);

  const fetchSales = async () => {
    const { data } = await api.get("/sales");
    setSales(data);
  };

  const downloadBill = async (id) => {
    const res = await api.get(`/sales/${id}/bill`, { responseType: "blob" });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `bill_${id}.pdf`);
    document.body.appendChild(link);
    link.click();
  };

  return (
    <div>
      <h2>Sales History</h2>
      <table>
        <thead>
          <tr>
            <th>Customer</th>
            <th>Fertilizer</th>
            <th>Quantity</th>
            <th>Total Amount</th>
            <th>Date</th>
            <th>Bill</th>
          </tr>
        </thead>
        <tbody>
          {sales.map((s) => (
            <tr key={s._id}>
              <td>{s.customerName}</td>
              <td>{s.fertilizer?.name}</td>
              <td>{s.quantity}</td>
              <td>₹{s.totalAmount}</td>
              <td>{new Date(s.date).toLocaleDateString()}</td>
              <td>
                <button onClick={() => downloadBill(s._id)}>Download Bill</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Sales;
