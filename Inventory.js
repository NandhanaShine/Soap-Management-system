import React, { useEffect, useState } from "react";
import API from "../api";
import Sidebar from "../components/Sidebar";

function Inventory() {
  const [stock, setStock] = useState(0);
  const [amount, setAmount] = useState("");

  useEffect(() => {
    const fetchStock = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await API.get("/inventory", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setStock(res.data.quantity_in_stock);
      } catch (err) {
        console.error("Error fetching stock:", err);
      }
    };
    fetchStock();
  }, []);

  const handleAddStock = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await API.post(
        "/inventory/add",
        { amount: Number(amount) }, // ✅ send JSON body
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(res.data.message);
      setStock(res.data.stock);
      setAmount("");
    } catch (err) {
      alert("Error adding stock");
      console.error("Add stock error:", err.response?.data || err.message);
    }
  };

  const handleReduceStock = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await API.post(
        "/inventory/reduce",
        { amount: Number(amount) }, // ✅ send JSON body
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(res.data.message);
      setStock(res.data.stock);
      setAmount("");
    } catch (err) {
      alert("Error reducing stock");
      console.error("Reduce stock error:", err.response?.data || err.message);
    }
  };

  return (
    <div style={{ display: "flex" }}>
      <Sidebar />
      <div style={{ flex: 1, padding: "20px" }}>
        <h2>Inventory Management</h2>
        <p>
          Current Stock: <b>{stock}</b> soap bars
        </p>
        <input
          type="number"
          placeholder="Enter amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <div style={{ marginTop: "10px" }}>
          <button onClick={handleAddStock}>Add Stock</button>
          <button onClick={handleReduceStock} style={{ marginLeft: "10px" }}>
            Reduce Stock
          </button>
        </div>
      </div>
    </div>
  );
}

export default Inventory;

