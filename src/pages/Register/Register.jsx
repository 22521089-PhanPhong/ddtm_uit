import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Form, Input, Button, Select, message } from "antd";
import { EyeInvisibleOutlined, EyeTwoTone } from "@ant-design/icons";
import "./Register.scss";
import bg from "../../assets/images/bg1.jpg";

const { Option } = Select;

const Register = () => {
  const navigate = useNavigate();
  const [role, setRole] = useState("student");

  const onFinish = async (values) => {
    try {
      // Nếu là giáo viên thì check verification code
      if (values.role === "teacher" && values.teacherCode !== "Teacher123") {
        message.error("Verification Code không đúng!");
        return;
      }

      await axios.post("http://localhost:5000/api/user/register", values);

      message.success("Đăng ký thành công!");
      setTimeout(() => navigate("/login"), 800);
    } catch (error) {
      console.error(error);
      message.error(error.response?.data?.message || "Đăng ký thất bại!");
    }
  };

  return (
    <div className="login_wrap">
      {/* Background */}
      <div className="overlay">
        <img src={bg} alt="background" />
      </div>

      {/* Box đăng ký */}
      <div className="login-box">
        <h1>ĐIỂM DANH THÔNG MINH UIT</h1>

        <Form
          layout="vertical"
          onFinish={onFinish}
          initialValues={{ role: "student" }}
          style={{ width: "100%" }}
        >
          <Form.Item
            label="Tên"
            name="name"
            rules={[{ required: true, message: "Vui lòng nhập tên!" }]}
          >
            <Input placeholder="Nhập tên" />
          </Form.Item>

          <Form.Item
            label="UID"
            name="uid"
            rules={[{ required: true, message: "Vui lòng nhập UID!" }]}
          >
            <Input placeholder="Nhập UID" />
          </Form.Item>

          <Form.Item label="Vai trò" name="role">
            <Select onChange={(value) => setRole(value)} defaultValue="student">
              <Option value="student">Học sinh</Option>
              <Option value="teacher">Giáo viên</Option>
            </Select>
          </Form.Item>

          {/* Chỉ hiển thị khi role = teacher */}
          {role === "teacher" && (
            <Form.Item
              label="Verification Code (for teacher only)"
              name="teacherCode"
              rules={[
                { required: true, message: "Vui lòng nhập mã xác nhận!" },
              ]}
            >
              <Input placeholder="Nhập mã xác nhận" />
            </Form.Item>
          )}

          <Form.Item
            label="Mật khẩu"
            name="password"
            rules={[{ required: true, message: "Vui lòng nhập mật khẩu!" }]}
          >
            <Input.Password
              placeholder="Nhập mật khẩu"
              iconRender={(visible) =>
                visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />
              }
            />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" className="btn" block>
              Đăng ký
            </Button>
          </Form.Item>
        </Form>

        <div className="div_no_account">
          <span>Bạn đã có tài khoản ?</span>
          <a href="/login"> Đăng nhập</a>
        </div>
      </div>
    </div>
  );
};

export default Register;
