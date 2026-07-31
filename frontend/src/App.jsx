import Sidebar from "./components/Sidebar.jsx";
import ChatWindow from "./components/ChatWindow.jsx";
import { AuthContext,AuthContextProvider } from "./AuthContext.jsx";
import { useContext, useState } from "react";
import Dashboard from "./components/Dashboard.jsx";
import { Routes, Route } from "react-router-dom";
import Login from "./components/Login";
import Signup from "./components/Register.jsx";
import "./App.css";
import NoPageFound from "./components/NoPageFound.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";


function App() {

    return (
      <AuthContextProvider >
        <Routes>

            <Route
                path="/login"
                element={<Login />}
            />

            <Route
                path="/signup"
                element={<Signup />}
            />

            <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                
              }
            />

            <Route
                path="/*"
                element={<NoPageFound />}
            />

        </Routes>
      </AuthContextProvider>

    );

}

export default App;