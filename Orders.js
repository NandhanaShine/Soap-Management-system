import React, { useState, useEffect } from "react";
import API from "../api";
import Sidebar from "../components/Sidebar";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState({ customer_name: "", quantity: "", price_per_bar: "" });

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await API.get("/orders", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders(res.data);
    } catch (err) {
      console.error("Error fetching orders:", err);
    }
  };

  const placeOrder = async () => {
    try {
      const token = localStorage.getItem("token");
      await API.post("/orders",
        {
          customer_name: form.customer_name,
          quantity: Number(form.quantity),
          price_per_bar: Number(form.price_per_bar),
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Order placed successfully");
      setForm({ customer_name: "", quantity: "", price_per_bar: "" });
      fetchOrders();
    } catch (err) {
      alert("Error placing order");
      console.error("Order error:", err.response?.data || err.message);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  return (
    <div style={{ display: "flex" }}>
      <Sidebar />
      <div style={{ flex: 1, padding: "20px" }}>
        <h2>Orders</h2>
        <input
          type="text"
          placeholder="Customer Name"
          value={form.customer_name}
          onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
        />
        <input
          type="number"
          placeholder="Quantity"
          value={form.quantity}
          onChange={(e) => setForm({ ...form, quantity: e.target.value })}
        />
        <input
          type="number"
          placeholder="Price per Bar"
          value={form.price_per_bar}
          onChange={(e) => setForm({ ...form, price_per_bar: e.target.value })}
        />
        <button onClick={placeOrder}>Place Order</button>

        <h3>Order History</h3>
        <ul>
          {orders.map((o, idx) => (
            <li key={idx}>
              {o.customer_name} - {o.quantity} bars @ ₹{o.price_per_bar} each = ₹{o.total_amount}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default Orders;
