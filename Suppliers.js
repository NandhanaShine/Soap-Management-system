import React, { useState, useEffect } from "react";
import API from "../api";
import Sidebar from "../components/Sidebar";

function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [form, setForm] = useState({ name: "", contact: "", address: "" });

  const fetchSuppliers = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await API.get("/suppliers", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSuppliers(res.data);
    } catch (err) {
      console.error("Error fetching suppliers:", err);
    }
  };

  const addSupplier = async () => {
    try {
      const token = localStorage.getItem("token");
      await API.post("/suppliers", form, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Supplier added successfully");
      setForm({ name: "", contact: "", address: "" });
      fetchSuppliers();
    } catch (err) {
      alert("Error adding supplier");
      console.error("Supplier error:", err.response?.data || err.message);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  return (
    <div style={{ display: "flex" }}>
      <Sidebar />
      <div style={{ flex: 1, padding: "20px" }}>
        <h2>Suppliers</h2>
        <input
          type="text"
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <input
          type="text"
          placeholder="Contact"
          value={form.contact}
          onChange={(e) => setForm({ ...form, contact: e.target.value })}
        />
        <input
          type="text"
          placeholder="Address"
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
        />
        <button onClick={addSupplier}>Add Supplier</button>

        <h3>Supplier List</h3>
        <ul>
          {suppliers.map((s, idx) => (
            <li key={idx}>{s.name} - {s.contact} - {s.address}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default Suppliers;


