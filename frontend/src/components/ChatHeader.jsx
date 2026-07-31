import { useNavigate } from "react-router-dom";
import { AuthContext } from "../AuthContext";
import { useContext } from "react";


export default function ChatHeader() {
  const navigate = useNavigate();

  const { user, setUser } = useContext(AuthContext);


  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };
  return (
    <div className="p-3 d-flex justify-content-between">
      <div>
        <h5 className="mb-0">PDF Chat Assistant</h5>
      </div>
      <div>
        <button className="me-2 border rounded-2 btn"> <i className="fa-solid fa-user"></i> {user.username}</button>
        <button className="me-2 border rounded-2 btn"> <i className="fa-solid fa-envelope"></i> {user.email}</button>
        <button className="btn btn-danger" onClick={logout}>
          Logout
        </button>
      </div>
    </div>
  );
}
