import axios from "axios";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.scss";
import bg from "../../assets/images/bg1.jpg";
import { toast, ToastContainer } from "react-toastify";

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    uid: "",
    password: "",
  });

  const accessToken = localStorage.getItem("token");

  useEffect(() => {
    if (accessToken) {
      if (localStorage.getItem("role") === "teacher") {
        navigate("/teacher");
      } else {
        navigate("/student");
      }
    }
  }, []);

  const handleOnChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleLogin = async () => {
    try {
      if (!formData.uid || !formData.password) {
        toast.error("Vui lòng điền đầy đủ thông tin!");
        return;
      }
      const response = await axios.post(
        "http://localhost:5000/api/user/login",
        formData
      );
      const token = response.data.token;

      if (response.data.role === "teacher") {
        navigate("/teacher");
      } else {
        navigate("/student");
      }

      localStorage.setItem("token", token);
      localStorage.setItem("name", response.data.name);
      localStorage.setItem("role", response.data.role);
      localStorage.setItem("userId", response.data._id);
    } catch (error) {
      if (
        error.response?.data?.message === "Invalid Credential!" ||
        error.response?.data?.message === "User Not Found!"
      ) {
        toast.error("Bạn đã nhập sai tài khoản hoặc mật khẩu !");
      }
    }
  };

  return (
    <div className="login_wrap">
      <div className="overlay">
        <img src={bg} alt="background" />
      </div>

      <div className="login-box">
        <h1>ĐIỂM DANH THÔNG MINH UIT</h1>

        <div className="input_wrap">
          <span>UID</span>
          <input name="uid" onChange={handleOnChange} />
        </div>

        <div className="input_wrap">
          <span>Password</span>
          <input name="password" type="password" onChange={handleOnChange} />
        </div>

        <div>
          <button className="btn" onClick={handleLogin}>
            Đăng Nhập
          </button>

          <div className="div_no_account">
            <span>Bạn chưa có tài khoản?</span>
            <a href="/register">Đăng ký</a>
          </div>
        </div>
      </div>

      <ToastContainer />
    </div>
  );
};

export default Login;
