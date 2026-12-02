import { Routes, Route } from "react-router-dom"
import { ToastMessageBox } from "./components/ToastMessageBox.jsx"
import NotFound from "./Page/NotFound.jsx"
import PublicProfile from "./Page/PublicProfile.jsx"
import Register from "./Page/Register.jsx"
import Login from "./Page/Login.jsx"
import Dashboard from "./Page/Dashboard.jsx"

const App = () => {
  return (
    <>
      <ToastMessageBox />
      <Routes>
        <Route path="/*" element={<NotFound />} />
        <Route path="/" element={<PublicProfile />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>

    </>
  )
}

export default App