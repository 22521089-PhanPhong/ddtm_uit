import React, { useEffect } from "react";
import { Dropdown, Button } from "antd";
import { UserOutlined, LogoutOutlined } from "@ant-design/icons";
import logo from "../../assets/images/uitlogo.png";
import { useNavigate, useLocation } from "react-router-dom";
import "./Header.scss";

const Header = () => {
  const name = localStorage.getItem("name");
  const token = localStorage.getItem("token");
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!token) navigate("/login");
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const items = [
    {
      key: "logout",
      label: (
        <Button
          type="text"
          icon={<LogoutOutlined />}
          danger
          onClick={handleLogout}
          style={{ width: "100%", textAlign: "left" }}
        >
          Đăng xuất
        </Button>
      ),
    },
  ];

  return (
    <div className="main-header">
      <div className="header-left">
        <img
          src={logo}
          alt="Logo UIT"
          className="logo"
          onClick={() => navigate("/teacher")}
        />
      </div>

      <nav className="header-center">
        <a
          className={`nav-item ${
            location.pathname.startsWith("/teacher") &&
            !location.pathname.includes("/teacher/history")
              ? "active"
              : ""
          }`}
          onClick={() => navigate("/teacher")}
        >
          Trang chủ
        </a>

        <a
          className={`nav-item ${
            location.pathname.includes("/teacher/history") ? "active" : ""
          }`}
          onClick={() => navigate("/teacher/history")}
        >
          Lịch sử điểm danh
        </a>
      </nav>

      <div className="header-right">
        <Dropdown menu={{ items }} placement="bottomRight" arrow>
          <div className="userIcon">
            <p>{name}</p>
            <UserOutlined style={{ fontSize: "20px", marginLeft: "8px" }} />
          </div>
        </Dropdown>
      </div>
    </div>
  );
};

export default Header;
