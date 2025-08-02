import React, { useEffect, useState } from "react";
import API from "../api";
import Sidebar from "../components/Sidebar";

function Purchases() {
  const [purchases, setPurchases] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [supplierId, setSupplierId] = useState("");
  const [amount, setAmount] = useState("");

  // Fetch Purchases
  const fetchPurchases = async () => {
    try {
      const res = await API.get("/purchases");
      setPurchases(res.data);
    } catch (err) {
      console.error("Error fetching purchases:", err);
    }
  };

  // Fetch Suppliers
  const fetchSuppliers = async () => {
    try {
      const res = await API.get("/suppliers");
      setSuppliers(res.data);
    } catch (err) {
      console.error("Error fetching suppliers:", err);
    }
  };

  // Add Purchase
  const addPurchase = async () => {
    if (!supplierId || !amount) {
      alert("Please select a supplier and enter amount");
      return;
    }
    try {
      await API.post("/purchases", {
        supplier_id: Number(supplierId),
        amount: Number(amount),
      });
      setSupplierId("");
      setAmount("");
      fetchPurchases();
    } catch (err) {
      console.error("Error adding purchase:", err);
      alert("Error adding purchase");
    }
  };

  useEffect(() => {
    fetchPurchases();
    fetchSuppliers();
  }, []);

  return (
    <div style={{ display: "flex" }}>
      <Sidebar />
      <div style={{ flex: 1, padding: "20px" }}>
        <h2>Purchases</h2>

        <div style={{ marginBottom: "20px" }}>
          <select
            value={supplierId}
            onChange={(e) => setSupplierId(e.target.value)}
          >
            <option value="">Select Supplier</option>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <input
            type="number"
            placeholder="Enter amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            style={{ marginLeft: "10px" }}
          />
          <button onClick={addPurchase} style={{ marginLeft: "10px" }}>
            Add Purchase
          </button>
        </div>

        <h3>Purchase History</h3>
        <ul>
          {purchases.map((p, idx) => (
            <li key={idx}>
              Purchase ID: {p.id} | Supplier ID: {p.supplier_id} | Amount:{" "}
              {p.amount}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default Purchases;

