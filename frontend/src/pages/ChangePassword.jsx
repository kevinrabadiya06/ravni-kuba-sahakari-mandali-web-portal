import React, { useState } from "react";
import API from "../api";

export default function ChangePassword({ user, onDone }) {
  const [oldPass, setOldPass] = useState("");
  const [newPass, setNewPass] = useState("");

  const submit = async () => {
    try {
      await API.post("/auth/change-password", { mobile: user.mobile, oldPassword: oldPass, newPassword: newPass });
      alert("Password changed");
      onDone();
    } catch (err) {
      alert(err.response?.data?.message || "Failed");
    }
  };

  return (
    <div className="container">
      <div className="card" style={{maxWidth:480, margin:"30px auto"}}>
        <h3>Change Password (First login)</h3>
        <input className="input" placeholder="Old password" value={oldPass} onChange={e=>setOldPass(e.target.value)} />
        <div style={{height:8}}/>
        <input className="input" placeholder="New password" value={newPass} onChange={e=>setNewPass(e.target.value)} />
        <div style={{height:12}}/>
        <button className="btn btn-primary" onClick={submit}>Change</button>
      </div>
    </div>
  );
}
