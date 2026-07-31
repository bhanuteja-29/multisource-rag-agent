import Sidebar from "./Sidebar.jsx";
import ChatWindow from "./ChatWindow.jsx";
import { ChatContext, MyContextProvider } from "../ChatContext.jsx";
import { useContext, useState } from "react";

function Dashboard() {
  return (
    <MyContextProvider>
      <div className="container-fluid vh-100 p-0 d-flex flex-column">
        <div className="row flex-grow-1 m-0">
          <div className="col-2 p-2 border-end">
            <Sidebar />
          </div>

          <div className="col-10 p-2">
            <ChatWindow />
          </div>
        </div>
      </div>
    </MyContextProvider>
  );
}

export default Dashboard;
