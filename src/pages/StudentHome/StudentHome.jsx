import { useNavigate } from "react-router-dom";

import StudentClassBox from "../../components/studentClassBox/StudentClassBox";

const StudentHome = () => {
  const navigate = useNavigate();

  const handleNavigate = () => {
    navigate("/");
  };
  return (
    <div>
      <div>
        <StudentClassBox />
      </div>
    </div>
  );
};

export default StudentHome;
