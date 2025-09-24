import React, { useEffect, useState } from "react";
import api from "../api/api";

function Members() {
  const [members, setMembers] = useState([]);
  const [me, setMe] = useState(null);
  const [form, setForm] = useState({ name: "", mobile: "", password: "", role: "member" });

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      const [meRes, memRes] = await Promise.all([
        api.get("/profile"),
        api.get("/members"),
      ]);
      setMe(meRes.data);
      setMembers(memRes.data);
    } catch (err) {
      console.error("Error fetching members:", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/members", form);
      setForm({ name: "", mobile: "", password: "", role: "member" });
      fetchAll();
    } catch (err) {
      console.error("Error adding member:", err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this member?")) {
      try {
        await api.delete(`/members/${id}`);
        fetchAll();
      } catch (err) {
        console.error("Error deleting member:", err);
      }
    }
  };

  return (
    <div className="card">
      <h2 style={{marginBottom:12}}>Mandali Members</h2>

      {me?.role === "admin" && (
        <form onSubmit={handleSubmit} style={{display:"grid", gridTemplateColumns:"1fr 1fr 1fr auto", gap:8, marginBottom:12}}>
          <input className="input" type="text" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <input className="input" type="text" placeholder="Mobile" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} required />
          <input className="input" type="password" placeholder="Temp Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          <button type="submit" className="btn btn-primary">Add Member</button>
        </form>
      )}

      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Mobile</th>
            {me?.role === "admin" && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {members.map((member) => (
            <tr key={member._id}>
              <td>{member.name}</td>
              <td>{member.mobile}</td>
              {me?.role === "admin" && (
                <td>
                  <button className="btn btn-danger" onClick={() => handleDelete(member._id)}>Delete</button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Members;
