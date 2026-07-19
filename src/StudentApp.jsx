import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import Footer from "./components/Footer/Footer";
import "./App.css";
import StudentHeader from "./components/Header/StudentHeader";

const App = () => {
  useEffect(() => {
    const role = localStorage.getItem("role");
    if (role !== "student") {
      window.location.href = "/login";
    }
  }, []);
  return (
    <div className="app-container">
      <StudentHeader />
      <main className="main-content">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default App;
