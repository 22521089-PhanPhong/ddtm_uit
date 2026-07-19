import React, { useEffect } from "react";
import { Dropdown, Button } from "antd";
import { UserOutlined, LogoutOutlined } from "@ant-design/icons";
import logo from "../../assets/images/uitlogo.png";
import { useNavigate } from "react-router-dom";
import "./Header.scss";

const StudentHeader = () => {
  const name = localStorage.getItem("name");
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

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
          onClick={() => navigate("/student")}
        />
      </div>

      <nav className="header-center">
        <a className="nav-item active">Trang chủ</a>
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

export default StudentHeader;
