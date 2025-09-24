import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Members from "./pages/Members";
import FertilizerStock from "./pages/FertilizerStock";
import SellFertilizer from "./pages/SellFertilizer";
import SalesHistory from "./pages/SalesHistory";
import Farmers from "./pages/Farmers";
import Reports from "./pages/Reports";
import Insights from "./pages/Insights";
import CropLoanReport from "./pages/CropLoanReport";
import SellingReport from "./pages/SellingReport";
import Profile from "./pages/Profile";
import "./App.css";
import "./styles/farmingTheme.css";
import Navbar from "./components/Navbar";
// Simple private route
const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route
          path="/"
          element={
            <PrivateRoute>
              <div className="bg-cover bg-hero page">
                <div className="container">
                  <Navbar />
                  <Dashboard />
                </div>
              </div>
            </PrivateRoute>
          }
        />
        <Route path="/profile" element={<PrivateRoute><div className="bg-cover bg-farmer page"><div className="container"><Navbar /><Profile /></div></div></PrivateRoute>} />
        <Route path="/members" element={<PrivateRoute><div className="bg-cover bg-field page"><div className="container"><Navbar /><Members /></div></div></PrivateRoute>} />
        <Route path="/fertilizer" element={<PrivateRoute><div className="bg-cover bg-bags page"><div className="container"><Navbar /><FertilizerStock /></div></div></PrivateRoute>} />
        <Route path="/sell-fertilizer" element={<PrivateRoute><div className="bg-cover bg-fertilizer page"><div className="container"><Navbar /><SellFertilizer /></div></div></PrivateRoute>} />
        <Route path="/sales-history" element={<PrivateRoute><div className="bg-cover bg-field page"><div className="container"><Navbar /><SalesHistory /></div></div></PrivateRoute>} />
        <Route path="/farmers" element={<PrivateRoute><div className="bg-cover bg-field page"><div className="container"><Navbar /><Farmers /></div></div></PrivateRoute>} />
        <Route path="/reports" element={<PrivateRoute><div className="bg-cover bg-hero page"><div className="container"><Navbar /><Reports /></div></div></PrivateRoute>} />
        <Route path="/insights" element={<PrivateRoute><div className="bg-cover bg-hero page"><div className="container"><Navbar /><Insights /></div></div></PrivateRoute>} />
        <Route path="/reports/crop-loan" element={<PrivateRoute><div className="bg-cover bg-field page"><div className="container"><Navbar /><CropLoanReport /></div></div></PrivateRoute>} />
        <Route path="/reports/selling" element={<PrivateRoute><div className="bg-cover bg-fertilizer page"><div className="container"><Navbar /><SellingReport /></div></div></PrivateRoute>} />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
