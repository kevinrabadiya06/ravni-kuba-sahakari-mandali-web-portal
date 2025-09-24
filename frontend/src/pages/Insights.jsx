import { useEffect, useState } from "react";
import api from "../api/api";

const Bar = ({ labels, values, title, color = "#4db86b" }) => {
  const max = Math.max(1, ...values);
  return (
    <div className="card" style={{marginBottom:12}}>
      <div className="section-title">{title}</div>
      <div style={{display:"grid",gridTemplateColumns:"1fr",gap:6}}>
        {labels.map((l, i) => (
          <div key={l} style={{display:"grid",gridTemplateColumns:"160px 1fr",alignItems:"center",gap:10}}>
            <div className="small" style={{whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{l}</div>
            <div style={{background:"#eef6f0",borderRadius:8,height:18,position:"relative"}}>
              <div style={{position:"absolute",inset:"0 0 0 0"}}>
                <div style={{width:`${(values[i]/max)*100}%`,height:"100%",background:color,borderRadius:8}} />
              </div>
              <div style={{position:"absolute",right:8,top:0,bottom:0,display:"grid",placeItems:"center",fontSize:12,color:"#1b3b28"}}>{values[i]}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default function Insights(){
  const [data, setData] = useState({ fertilizerTotals: [], sellerTotals: [], dailySales: [] });
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const r = await api.get("/reports/analytics");
        setData(r.data || { fertilizerTotals: [], sellerTotals: [], dailySales: [] });
        setError("");
      } catch (e) {
        const msg = e.response?.status === 404 ? "Analytics endpoint not found on server" : (e.response?.data?.message || "Failed to load analytics");
        setError(msg);
      }
    };
    load();
  }, []);

  const fertLabels = data.fertilizerTotals.map(x=>x.name);
  const fertValues = data.fertilizerTotals.map(x=>x.totalQty);

  const sellerLabels = data.sellerTotals.map(x=>x.seller);
  const sellerValues = data.sellerTotals.map(x=>x.totalAmount);

  const dayLabels = data.dailySales.map(x=>x.date);
  const dayValues = data.dailySales.map(x=>x.totalAmount);

  return (
    <div>
      <div className="card">
        <div className="section-title">Insights</div>
        <div className="small">Graphical selling insight and member work progress</div>
        {error && <div style={{marginTop:8,color:"#b91c1c",fontWeight:700}}>{error}</div>}
      </div>

      <Bar labels={fertLabels} values={fertValues} title="Fertilizer Quantity Sold" color="#4db86b" />
      <Bar labels={sellerLabels} values={sellerValues} title="Seller Performance (Amount)" color="#f7a400" />
      <Bar labels={dayLabels} values={dayValues} title="Daily Sales (Amount) - Last 30 Days" color="#2b7a3e" />
    </div>
  );
}


