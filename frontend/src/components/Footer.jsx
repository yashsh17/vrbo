import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer style={styles.footer}>
      {/* TOP */}
      <div style={styles.top}>
        {/* BRAND */}
        <div>
          <h3 style={styles.logo}>VRBO</h3>
          <p style={styles.text}>
            Book unique vacation rentals, cabins, villas & more.
          </p>
        </div>

        {/* LINKS */}
        <div>
          <h4 style={styles.heading}>Explore</h4>
          <Link to="/" style={styles.link}>All Listings</Link><br />
          <Link to="/add" style={styles.link}>Add Listing</Link><br />
          <Link to="/my-bookings" style={styles.link}>My Bookings</Link>
        </div>

        <div>
          <h4 style={styles.heading}>Account</h4>
          <Link to="/login" style={styles.link}>Login</Link><br />
          <Link to="/register" style={styles.link}>Sign Up</Link>
        </div>

        <div>
          <h4 style={styles.heading}>Company</h4>
          <span style={styles.link}>About</span><br />
          <span style={styles.link}>Careers</span><br />
          <span style={styles.link}>Support</span>
        </div>
      </div>

      {/* BOTTOM */}
      <div style={styles.bottom}>
        © {new Date().getFullYear()} VRBO • All rights reserved
      </div>
    </footer>
  );
}

const styles = {
  footer: {
    marginTop: 60,
    background: "#f7f7f7",
    borderTop: "1px solid #ddd",
  },
  top: {
    maxWidth: 1200,
    margin: "0 auto",
    padding: "40px 20px",
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: 30,
  },
  logo: {
    fontSize: 24,
    fontWeight: 700,
    marginBottom: 8,
  },
  text: {
    color: "#666",
    fontSize: 14,
    lineHeight: 1.6,
  },
  heading: {
    marginBottom: 10,
    fontSize: 16,
    fontWeight: 600,
  },
  link: {
    textDecoration: "none",
    color: "#555",
    fontSize: 14,
    lineHeight: 2,
    cursor: "pointer",
  },
  bottom: {
    textAlign: "center",
    padding: "16px",
    fontSize: 13,
    color: "#777",
    borderTop: "1px solid #ddd",
  },
};

export default Footer;
