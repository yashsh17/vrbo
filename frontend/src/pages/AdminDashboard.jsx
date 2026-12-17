import { useEffect, useState } from "react";
import axios from "axios";
import { authHeader } from "../utils/authHeader";
import { useNavigate } from "react-router-dom";

function AdminDashboard() {
  const [bookings, setBookings] = useState([]);
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    // ⛔ extra safety
    if (!user || user.role !== "admin") {
      navigate("/");
      return;
    }

    axios
      .get("http://localhost:5000/api/admin/bookings", {
        headers: authHeader(),
      })
      .then((res) => setBookings(res.data))
      .catch((err) => console.log(err));
  }, []);

  return (
    <div style={{ padding: 30 }}>
      <h2>Admin Dashboard – All Bookings</h2>

      {bookings.length === 0 && <p>No bookings found</p>}

      {bookings.map((b) => (
        <div
          key={b._id}
          style={{
            border: "1px solid #ddd",
            padding: 16,
            marginBottom: 16,
            borderRadius: 10,
            background: "#fff",
          }}
        >
          <h3>{b.propertyId?.title}</h3>
          <p>
            User: <b>{b.userId?.name}</b> ({b.userId?.email})
          </p>
          <p>
            ₹ {b.totalPrice} | {b.nights} nights
          </p>

          <button
            style={{
              background: "#e63946",
              color: "#fff",
              border: "none",
              padding: "6px 12px",
              borderRadius: 8,
              cursor: "pointer",
            }}
            onClick={async () => {
              if (confirm("Delete this booking?")) {
                await axios.delete(
                  `http://localhost:5000/api/admin/bookings/${b._id}`,
                  { headers: authHeader() }
                );
                setBookings(bookings.filter(x => x._id !== b._id));
              }
            }}
          >
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}

export default AdminDashboard;



