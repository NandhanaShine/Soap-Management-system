import React from "react";
import Sidebar from "../components/Sidebar";

function Dashboard() {
  return (
    <div style={{ display: "flex" }}>
      <Sidebar />
      <div style={{ marginLeft: "220px", padding: "20px" }}>
        <h1>Welcome to Soap Management System Dashboard 🚿</h1>
        <p>You are logged in successfully.</p>
      </div>
    </div>
  );
}

export default Dashboard;
