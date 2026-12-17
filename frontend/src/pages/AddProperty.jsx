import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { authHeader } from "../utils/authHeader";
import "./AddProperty.css";

function AddProperty() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [price, setPrice] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await axios.post(
        "http://localhost:5000/api/properties",
        { title: title.trim(), location: location.trim(), price: Number(price) },
        { headers: authHeader() }
      );

      navigate("/", {
        state: {
          createdPropertyId: response.data._id,
          createdNotice: `${response.data.title || title} was added to All Listings.`,
        },
      });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Could not add this property. Check your connection and try again."
      );
      setSubmitting(false);
    }
  };

  return (
    <main className="add-property-page">
      <div className="add-property-heading">
        <p className="add-property-eyebrow">Share your space</p>
        <h1>List your property</h1>
        <p>
          Add a few details to introduce your stay to guests. Once it is saved,
          we will take you straight to All Listings.
        </p>
      </div>

      <section className="add-property-card">
        <div className="add-property-card-heading">
          <span className="add-property-step">01</span>
          <div>
            <h2>Property details</h2>
            <p>Tell guests what makes this place special.</p>
          </div>
        </div>

        <form className="add-property-form" onSubmit={handleSubmit}>
          <label>
            <span>Property name</span>
            <input
              type="text"
              placeholder="e.g. Mountain View Cabin"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={100}
              required
            />
          </label>

          <label>
            <span>Location</span>
            <input
              type="text"
              placeholder="City, region"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              maxLength={120}
              required
            />
          </label>

          <label>
            <span>Price per night</span>
            <div className="add-property-price">
              <span aria-hidden="true">₹</span>
              <input
                type="number"
                min="1"
                step="1"
                placeholder="Enter nightly price"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                required
              />
            </div>
          </label>

          {error && (
            <p className="add-property-error" role="alert">
              {error}
            </p>
          )}

          <div className="add-property-actions">
            <Link to="/" className="add-property-cancel">
              Cancel
            </Link>
            <button type="submit" disabled={submitting}>
              {submitting ? "Saving your listing…" : "Add to All Listings"}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}

export default AddProperty;
