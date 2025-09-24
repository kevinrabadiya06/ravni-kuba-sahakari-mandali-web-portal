import { Link } from "react-router-dom";

const Dashboard = () => {
  const tiles = [
    { to: "/fertilizer", title: "View Stock", desc: "Check current fertilizer stock", emoji: "📦", color: "var(--leaf-500)" },
    { to: "/sell-fertilizer", title: "Sell Fertilizer", desc: "Create a new sale", emoji: "🧾", color: "#22c55e" },
    { to: "/sales-history", title: "Sales History", desc: "Review past sales", emoji: "📈", color: "#06b6d4" },
    { to: "/farmers", title: "Farmers", desc: "Manage crop loans", emoji: "🌾", color: "#f59e0b" },
    { to: "/members", title: "Members", desc: "View and manage members", emoji: "👥", color: "#a855f7" },
    { to: "/reports", title: "Reports", desc: "Download PDF reports", emoji: "📄", color: "#ef4444" },
  ];

  return (
    <div className="card">
      <div className="dash-header">
        <div>
          <h2>Welcome to Sahakari Dashboard</h2>
          <p className="small">Quick actions for everyday operations</p>
        </div>
      </div>
      <div className="dash-grid">
        {tiles.map(t => (
          <Link key={t.to} to={t.to} className="dash-card">
            <div className="dash-emoji" style={{ background: `${t.color}20`, color: t.color }}>{t.emoji}</div>
            <div className="dash-title">{t.title}</div>
            <div className="dash-desc">{t.desc}</div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
