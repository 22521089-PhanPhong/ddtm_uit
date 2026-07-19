import { createBrowserRouter, Navigate } from "react-router-dom";

import Login from "../pages/Login/Login";
import Register from "../pages/Register/Register";

import App from "../App";
import StudentApp from "../StudentApp";

import Home from "../pages/Home/Home";
import StudentHome from "../pages/StudentHome/StudentHome";

import ClassDetails from "../pages/ClassDetails/ClassDetails";
import Attendance from "../pages/Attendance/Attendance";

import AttendanceHistory from "../pages/AttendanceHistory/AttendanceHistory";
import AttendanceHistoryDetails from "../pages/AttendanceHistoryDetails/AttendanceHistoryDetails";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/login" />,
  },

  // ===== TEACHER =====
  {
    element: <App />,
    children: [
      { path: "teacher", element: <Home /> },
      { path: "class/:id", element: <ClassDetails /> },
      { path: "class/attendance/:id", element: <Attendance /> },
      { path: "teacher/history", element: <AttendanceHistory /> },
      {
        path: "teacher/history/details/:classId",
        element: <AttendanceHistoryDetails />,
      },
    ],
  },

  // ===== STUDENT =====
  {
    element: <StudentApp />,
    children: [{ path: "student", element: <StudentHome /> }],
  },

  // ===== AUTH =====
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/register",
    element: <Register />,
  },
]);

export default router;
