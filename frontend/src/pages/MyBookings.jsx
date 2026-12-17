import { useEffect, useState } from "react";
import axios from "axios";

function MyBookings() {
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/bookings/my", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      })
      .then((res) => setBookings(res.data))
      .catch((err) => console.log(err));
  }, []);

  return (
    <div style={styles.container}>
      <h2 style={styles.pageTitle}>My Bookings</h2>

      {bookings.length === 0 && (
        <p style={styles.emptyText}>No bookings found</p>
      )}

      <div style={styles.grid}>
        {bookings.map((b) => (
          <div key={b._id} style={styles.card}>
            <h3 style={styles.propertyTitle}>
              {b.propertyId?.title}
            </h3>
            <p style={styles.location}>
              {b.propertyId?.location}
            </p>

            <div style={styles.divider} />

            <p style={styles.text}>
              <b>Check-in:</b> {b.checkIn}
            </p>
            <p style={styles.text}>
              <b>Check-out:</b> {b.checkOut}
            </p>

            <p style={styles.text}>
              Nights: <b>{b.nights}</b>
            </p>

            <p style={styles.price}>
              ₹ {b.totalPrice}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    padding: "40px",
    backgroundColor: "#f7f7f7",
  },
  pageTitle: {
    fontSize: "32px",
    marginBottom: "30px",
    textAlign: "center",
  },
  emptyText: {
    textAlign: "center",
    color: "#666",
    fontSize: "16px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
    gap: "25px",
    marginTop: "20px",
  },
  card: {
    backgroundColor: "#fff",
    padding: "24px",
    borderRadius: "16px",
    boxShadow: "0 12px 30px rgba(0,0,0,0.08)",
  },
  propertyTitle: {
    fontSize: "20px",
    marginBottom: "4px",
  },
  location: {
    color: "#666",
    fontSize: "14px",
  },
  divider: {
    height: "1px",
    backgroundColor: "#eee",
    margin: "15px 0",
  },
  text: {
    fontSize: "14px",
    marginBottom: "6px",
  },
  price: {
    marginTop: "12px",
    fontSize: "18px",
    fontWeight: "600",
    color: "#ff385c",
  },
};

export default MyBookings;

