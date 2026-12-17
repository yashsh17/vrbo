import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import "./Navbar.css";

function readUser() {
  try { return JSON.parse(localStorage.getItem("user") || "null"); }
  catch { localStorage.removeItem("user"); return null; }
}
function AccountIcon() {
  return <svg className="account-icon" viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="9" r="2.5" />
    <path d="M7.5 18c.7-2.5 2.2-3.8 4.5-3.8s3.8 1.3 4.5 3.8" />
  </svg>;
}
function SearchIcon() {
  return <svg className="search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></svg>;
}
const categories = [
  { label: "All", icon: "🌍" }, { label: "Homes", icon: "🏠" },
  { label: "Experiences", icon: "🎈" }, { label: "Services", icon: "🛎️" },
];
function formatDate(value) {
  if (!value) return "";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(value + "T12:00:00"));
}

function Navbar() {
  const navigate = useNavigate();
  const headerRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchExpanded, setSearchExpanded] = useState(false);
  const [activeCategory, setActiveCategory] = useState("All");
  const [destination, setDestination] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState("");
  const token = localStorage.getItem("token");
  const user = readUser();
  const firstName = user?.name?.trim().split(/\s+/)[0];
  const avatarLetter = firstName?.[0]?.toUpperCase() || "G";
  const closeOverlays = () => { setMenuOpen(false); setSearchExpanded(false); };

  useEffect(() => {
    let lastScrollY = window.scrollY;
    let accumulatedDelta = 0;
    let latestScrollY = lastScrollY;
    let frameId = 0;

    const handleScroll = () => {
      latestScrollY = window.scrollY;
      if (frameId) return;

      frameId = window.requestAnimationFrame(() => {
        frameId = 0;
        const currentScrollY = latestScrollY;

        if (currentScrollY <= 80) {
          accumulatedDelta = 0;
          setSearchExpanded(true);
          setMenuOpen(false);
        } else {
          accumulatedDelta += currentScrollY - lastScrollY;
          if (Math.abs(accumulatedDelta) >= 16) {
            const shouldExpand = accumulatedDelta < 0;
            setSearchExpanded((expanded) => expanded === shouldExpand ? expanded : shouldExpand);
            if (shouldExpand) setMenuOpen(false);
            accumulatedDelta = 0;
          }
        }

        lastScrollY = currentScrollY;
      });
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen && !searchExpanded) return undefined;
    const onPointerDown = (event) => {
      if (!headerRef.current?.contains(event.target)) { setMenuOpen(false); setSearchExpanded(false); }
    };
    const onKeyDown = (event) => { if (event.key === "Escape") { setMenuOpen(false); setSearchExpanded(false); } };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen, searchExpanded]);

  const toggleSearch = () => { setMenuOpen(false); setSearchExpanded((value) => !value); };
  const toggleMenu = () => { setSearchExpanded(false); setMenuOpen((value) => !value); };
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    closeOverlays();
    navigate("/login");
  };
  const dateSummary = checkIn && checkOut
    ? formatDate(checkIn) + " – " + formatDate(checkOut)
    : checkIn || checkOut ? "Add dates" : "Anytime";
  const guestSummary = guests ? guests + (Number(guests) === 1 ? " guest" : " guests") : "Add guests";
  const navLinkClass = ({ isActive }) => isActive ? "menu-link active" : "menu-link";

  return (
    <header className={"site-header" + (searchExpanded ? " search-expanded" : "")} ref={headerRef}>
      <div className="site-nav">
        <Link className="site-brand" to="/" aria-label="Home" onClick={closeOverlays}>
          <svg className="site-brand-mark" viewBox="0 0 40 40" aria-hidden="true" focusable="false"><path d="M5 7h8l7 20 7-20h8L23 36h-6L5 7Z" fill="currentColor" /></svg>
        </Link>
        {!searchExpanded ? (
          <button className="quick-search" type="button" aria-label="Open stay search" aria-expanded="false" onClick={toggleSearch}>
            <span className="quick-search-part primary">{destination.trim() || "Anywhere"}</span>
            <span className="quick-search-divider" aria-hidden="true" />
            <span className="quick-search-part">{dateSummary}</span>
            <span className="quick-search-divider" aria-hidden="true" />
            <span className="quick-search-part guest-summary">{guestSummary}</span>
            <span className="quick-search-button" aria-hidden="true"><SearchIcon /></span>
          </button>
        ) : (
          <nav className="stay-categories" aria-label="Browse categories">
            {categories.map((category) => (
              <button
                className={activeCategory === category.label ? "stay-category active" : "stay-category"}
                key={category.label} type="button" aria-pressed={activeCategory === category.label}
                onClick={() => setActiveCategory(category.label)}
              >
                <span className="category-icon" aria-hidden="true">{category.icon}</span>
                <span>{category.label}</span>
              </button>
            ))}
          </nav>
        )}
        <div className="site-nav-actions">
          <Link
            className="nav-account"
            to={token ? "/my-bookings" : "/login"}
            onClick={closeOverlays}
            aria-label={token ? "My account" : "Login"}
          >
            {token ? (
              <span className="nav-account-initial" aria-hidden="true">{avatarLetter}</span>
            ) : (
              <AccountIcon />
            )}
          </Link>
          <button
            className={menuOpen ? "nav-menu-toggle open" : "nav-menu-toggle"}
            type="button"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="site-navigation"
            onClick={toggleMenu}
          >
            <span /><span /><span />
          </button>
        </div>
        {menuOpen && (
          <div className="nav-menu" id="site-navigation">
            <nav className="menu-links" aria-label="Main navigation">
              <NavLink to="/" end className={navLinkClass} onClick={closeOverlays}>All Listings</NavLink>
              {token && <>
                <NavLink to="/add" className={navLinkClass} onClick={closeOverlays}>Add Listing</NavLink>
                <NavLink to="/my-bookings" className={navLinkClass} onClick={closeOverlays}>My Bookings</NavLink>
              </>}
              {user?.role === "admin" && <NavLink to="/admin" className={navLinkClass} onClick={closeOverlays}>Admin</NavLink>}
              {!token ? <>
                <Link className="menu-link" to="/login" onClick={closeOverlays}>Login</Link>
                <Link className="menu-link" to="/register" onClick={closeOverlays}>Sign Up</Link>
              </> : <button className="menu-link menu-logout" type="button" onClick={logout}>Log out</button>}
            </nav>
          </div>
        )}
      </div>
      {searchExpanded && (
        <div className="expanded-search-row">
          <form className="expanded-search-fields" onSubmit={(event) => { event.preventDefault(); setSearchExpanded(false); }}>
            <label className="search-field destination-field">
              <span className="search-field-label">Where</span>
              <input type="text" placeholder="Search destinations" value={destination} onChange={(event) => setDestination(event.target.value)} />
            </label>
            <div className="search-field date-field">
              <span className="search-field-label">When</span>
              <div className="date-inputs">
                <input type="date" aria-label="Check-in date" value={checkIn} onChange={(event) => setCheckIn(event.target.value)} />
                <span aria-hidden="true">–</span>
                <input type="date" aria-label="Check-out date" min={checkIn || undefined} value={checkOut} onChange={(event) => setCheckOut(event.target.value)} />
              </div>
            </div>
            <label className="search-field guests-field">
              <span className="search-field-label">Who</span>
              <input type="number" min="1" placeholder="Add guests" value={guests} onChange={(event) => setGuests(event.target.value)} />
            </label>
            <button className="search-submit" type="submit" aria-label="Close search"><SearchIcon /><span>Search</span></button>
          </form>
        </div>
      )}
    </header>
  );
}

export default Navbar;



