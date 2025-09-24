import React, { useEffect, useState } from "react";
import API from "../api/api";

export default function Profile({ user, setUser }) {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", mobile: "" });
  const [otpField, setOtpField] = useState("");
  const [otpSentFor, setOtpSentFor] = useState(null);
  const [oldPassword,setOldPassword] = useState("");
  const [newPassword,setNewPassword] = useState("");
  const [confirmPassword,setConfirmPassword] = useState("");

  useEffect(()=>{ load(); }, []);
  const load = async () => {
    const res = await API.get("/profile");
    setProfile(res.data);
    setForm({ name: res.data.name || "", email: res.data.email || "", mobile: res.data.mobile || "" });
  };

  const saveProfile = async () => {
    try { await API.put("/profile", { name: form.name, email: form.email }); alert("Saved"); load(); } catch(e){ alert(e.response?.data?.message || "Failed"); }
  };

  const sendMobileOtp = async () => {
    try { await API.post("/profile/send-mobile-otp", { newMobile: form.mobile }); setOtpSentFor(form.mobile); alert("OTP sent (SMS stub)"); }
    catch(e){ alert(e.response?.data?.message || "Failed"); }
  };

  const verifyMobileOtp = async () => {
    try { await API.post("/profile/verify-mobile-otp", { newMobile: otpSentFor, otp: otpField }); alert("Mobile updated"); setOtpSentFor(null); setOtpField(""); load(); }
    catch(e){ alert(e.response?.data?.message || "Failed"); }
  };

  const changePassword = async () => {
    try {
      await API.post("/profile/change-password", { oldPassword, newPassword, confirmPassword });
      alert("Password changed");
      setOldPassword(""); setNewPassword(""); setConfirmPassword("");
      localStorage.setItem("mustChangePassword", "0");
      window.location.href = "/";
    } catch (e) { alert(e.response?.data?.message || "Failed"); }
  };

  if (!profile) return <div className="card">Loading...</div>;

  return (
    <div>
      <div className="card">
        <h2>Profile</h2>
        <div>
          <label className="small">Name</label>
          <input className="input" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} />
        </div>
        <div style={{height:8}}/>
        <div>
          <label className="small">Email</label>
          <input className="input" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} />
        </div>
        <div style={{height:8}}/>
        <div>
          <label className="small">Mobile</label>
          <input className="input" value={form.mobile} onChange={e=>setForm({...form,mobile:e.target.value})} />
        </div>
        <div style={{display:"flex",gap:8,marginTop:8}}>
          <button className="btn" onClick={saveProfile}>Save</button>
          <button className="btn btn-primary" onClick={sendMobileOtp}>Send OTP to new mobile</button>
        </div>

        {otpSentFor && (
          <div style={{marginTop:12}}>
            <input className="input" placeholder="Enter OTP" value={otpField} onChange={e=>setOtpField(e.target.value)} style={{width:200}} />
            <button className="btn btn-primary" onClick={verifyMobileOtp}>Verify OTP</button>
          </div>
        )}
      </div>

      <div className="card">
        <h3>Change Password</h3>
        <input className="input" placeholder="Old password" type="password" value={oldPassword} onChange={e=>setOldPassword(e.target.value)} />
        <div style={{height:8}}/>
        <input className="input" placeholder="New password" type="password" value={newPassword} onChange={e=>setNewPassword(e.target.value)} />
        <div style={{height:8}}/>
        <input className="input" placeholder="Confirm new password" type="password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} />
        <div style={{height:12}}/>
        <button className="btn btn-primary" onClick={changePassword}>Change Password</button>
      </div>
    </div>
  );
}
