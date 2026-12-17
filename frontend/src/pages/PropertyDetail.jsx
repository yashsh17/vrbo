import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { authHeader } from "../utils/authHeader";
import "./PropertyDetail.css";

const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=85",
  "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=1600&q=85",
  "https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&w=1600&q=85",
];

const getLocalDate = () => {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
};

const addDays = (dateValue, days) => {
  if (!dateValue) return "";
  const date = new Date(`${dateValue}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

const formatPrice = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

function PropertyDetail() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [index, setIndex] = useState(0);
  const [checkIn, setCheckIn] = useState(
    location.state?.bookingDates?.checkIn || ""
  );
  const [checkOut, setCheckOut] = useState(
    location.state?.bookingDates?.checkOut || ""
  );
  const [submitting, setSubmitting] = useState(false);
  const [bookingFeedback, setBookingFeedback] = useState(null);

  useEffect(() => {
    let isCurrent = true;
    setLoading(true);
    setLoadError("");

    axios
      .get("http://localhost:5000/api/properties")
      .then((res) => {
        if (!isCurrent) return;
        const found = res.data.find((item) => item._id === id);
        setProperty(found || null);
        setIndex(0);
      })
      .catch(() => {
        if (isCurrent) setLoadError("Could not load this stay.");
      })
      .finally(() => {
        if (isCurrent) setLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [id]);

  const today = getLocalDate();
  const checkoutMin = checkIn ? addDays(checkIn, 1) : addDays(today, 1);
  const nights =
    checkIn && checkOut
      ? Math.round((Date.parse(checkOut) - Date.parse(checkIn)) / 86400000)
      : 0;
  const totalPrice = nights > 0 ? Number(property?.price) * nights : 0;
  const images = property?.images?.length
    ? property.images
    : FALLBACK_IMAGES;

  const updateCheckIn = (value) => {
    setCheckIn(value);
    if (checkOut && checkOut <= value) setCheckOut("");
    setBookingFeedback(null);
  };

  const handleBooking = async (event) => {
    event.preventDefault();
    setBookingFeedback(null);

    if (!localStorage.getItem("token")) {
      setBookingFeedback({
        type: "error",
        message: "Please sign in before confirming your stay.",
        loginRequired: true,
      });
      return;
    }

    if (!checkIn || !checkOut || checkIn < today || nights < 1) {
      setBookingFeedback({
        type: "error",
        message: "Choose a valid check-in and check-out date.",
      });
      return;
    }

    setSubmitting(true);
    try {
      await axios.post(
        "http://localhost:5000/api/bookings",
        { propertyId: id, checkIn, checkOut },
        { headers: authHeader() }
      );
      setBookingFeedback({
        type: "success",
        message: `Your stay is confirmed for ${nights} ${nights === 1 ? "night" : "nights"}.`,
      });
    } catch (error) {
      const needsLogin = error.response?.status === 401;
      setBookingFeedback({
        type: "error",
        message:
          error.response?.data?.message ||
          (needsLogin
            ? "Your session has expired. Please sign in again."
            : "We could not confirm this stay. Please try again."),
        loginRequired: needsLogin,
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="property-page property-state">
        <p role="status">Loading stay details…</p>
      </main>
    );
  }

  if (loadError || !property) {
    return (
      <main className="property-page property-state">
        <h1>{loadError || "This stay could not be found."}</h1>
        <Link to="/">Back to all stays</Link>
      </main>
    );
  }

  return (
    <main className="property-page">
      <button
        className="property-back-button"
        type="button"
        onClick={() => navigate(-1)}
      >
        <span aria-hidden="true">←</span> Back to stays
      </button>

      <div className="property-layout">
        <section className="property-main">
          <header className="property-heading">
            <p className="property-eyebrow">Your next getaway</p>
            <h1>{property.title}</h1>
            <p className="property-location">
              <span aria-hidden="true">⌖</span> {property.location}
            </p>
          </header>

          <div className="property-gallery">
            <img
              src={images[index] || FALLBACK_IMAGES[0]}
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src = FALLBACK_IMAGES[0];
              }}
              alt={property.title}
            />
            {images.length > 1 && (
              <>
                <button
                  className="gallery-arrow gallery-previous"
                  type="button"
                  aria-label="Previous photo"
                  onClick={() =>
                    setIndex((current) => (current + images.length - 1) % images.length)
                  }
                >
                  ‹
                </button>
                <button
                  className="gallery-arrow gallery-next"
                  type="button"
                  aria-label="Next photo"
                  onClick={() => setIndex((current) => (current + 1) % images.length)}
                >
                  ›
                </button>
                <span className="gallery-count">
                  {index + 1} / {images.length}
                </span>
              </>
            )}
          </div>

          <section className="property-about">
            <h2>A comfortable place to unwind</h2>
            <p>
              Enjoy a comfortable stay at this beautiful vacation rental.
              Discover the neighborhood, settle in, and make the space your own.
            </p>
          </section>
        </section>

        <aside className="booking-card">
          <div className="booking-price">
            <strong>{formatPrice(property.price)}</strong>
            <span>per night</span>
          </div>
          <p className="booking-caption">Choose your dates to reserve this stay.</p>

          <form className="booking-form" onSubmit={handleBooking}>
            <div className="booking-date-fields">
              <label>
                <span>Check-in</span>
                <input
                  type="date"
                  value={checkIn}
                  min={today}
                  required
                  onChange={(event) => updateCheckIn(event.target.value)}
                />
              </label>
              <label>
                <span>Check-out</span>
                <input
                  type="date"
                  value={checkOut}
                  min={checkoutMin}
                  required
                  onChange={(event) => {
                    setCheckOut(event.target.value);
                    setBookingFeedback(null);
                  }}
                />
              </label>
            </div>

            {nights > 0 ? (
              <div className="booking-price-breakdown">
                <div>
                  <span>{formatPrice(property.price)} × {nights} {nights === 1 ? "night" : "nights"}</span>
                  <strong>{formatPrice(totalPrice)}</strong>
                </div>
                <div className="booking-total">
                  <span>Total</span>
                  <strong>{formatPrice(totalPrice)}</strong>
                </div>
              </div>
            ) : (
              <p className="booking-date-hint">Select dates to see your total.</p>
            )}

            {bookingFeedback && (
              <div
                className={`booking-feedback ${bookingFeedback.type}`}
                role={bookingFeedback.type === "error" ? "alert" : "status"}
              >
                <p>{bookingFeedback.message}</p>
                {bookingFeedback.loginRequired && (
                  <Link
                    to="/login"
                    state={{
                      from: `/property/${id}`,
                      bookingDates: { checkIn, checkOut },
                    }}
                  >
                    Sign in
                  </Link>
                )}
                {bookingFeedback.type === "success" && (
                  <Link to="/my-bookings">View my bookings</Link>
                )}
              </div>
            )}

            <button
              className="booking-submit"
              type="submit"
              disabled={submitting || bookingFeedback?.type === "success"}
            >
              {submitting
                ? "Confirming your stay…"
                : bookingFeedback?.type === "success"
                  ? "Stay confirmed"
                  : "Confirm booking"}
            </button>
          </form>

          <p className="booking-footnote">
            You will find your confirmed stay in My Bookings.
          </p>
        </aside>
      </div>
    </main>
  );
}

export default PropertyDetail;
