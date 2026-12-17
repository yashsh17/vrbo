import { BrowserRouter, Routes, Route } from "react-router-dom";
import MyBookings from "./pages/MyBookings";
import Home from "./pages/Home";
import AddProperty from "./pages/AddProperty";
import Register from "./pages/Register";
import Login from "./pages/Login";
import EditProperty from "./pages/EditProperty";
import PropertyDetail from "./pages/PropertyDetail";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import AdminDashboard from "./pages/AdminDashboard";
// ⚠️ TEMP: MyBookings abhi comment
// import MyBookings from "./pages/MyBookings";

function App() {
  return (
    <BrowserRouter>
      <Navbar />   {/* ✅ PROPERLY CLOSED */}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/add" element={<AddProperty />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/edit/:id" element={<EditProperty />} />
        <Route path="/property/:id" element={<PropertyDetail />} />
        <Route path="/my-bookings" element={<MyBookings />} />
        
<Route path="/admin" element={<AdminDashboard />} />
        {/* <Route path="/my-bookings" element={<MyBookings />} /> */}
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}

export default App;




