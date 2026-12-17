import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { Link, useLocation } from "react-router-dom";
import { authHeader } from "../utils/authHeader";
import "./Home.css";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1505691938895-1758d7feb511";

const HERO_IMAGES = [
  "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=2000&q=85",
  "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=2000&q=85",
  "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&w=2000&q=85",
  "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=2000&q=85",
];

function readSavedProperties() {
  try {
    const saved = JSON.parse(localStorage.getItem("savedProperties") || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

const SORT_OPTIONS = [
  {
    value: "recommended",
    label: "Recommended",
    detail: "Best matches first",
    icon: "\u2726",
  },
  {
    value: "price-low",
    label: "Price: low to high",
    detail: "Lowest nightly price first",
    icon: "\u2191",
  },
  {
    value: "price-high",
    label: "Price: high to low",
    detail: "Highest nightly price first",
    icon: "\u2193",
  },
];

function SortControl({ sortBy, onChange }) {
  const [open, setOpen] = useState(false);
  const controlRef = useRef(null);
  const triggerRef = useRef(null);
  const selectedOption = SORT_OPTIONS.find((option) => option.value === sortBy);

  useEffect(() => {
    if (!open) return undefined;

    const closeOnOutsidePointer = (event) => {
      if (!controlRef.current?.contains(event.target)) setOpen(false);
    };

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePointer);
  }, [open]);

  const closeMenu = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <div
      className={open ? "sort-control open" : "sort-control"}
      ref={controlRef}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) closeMenu();
      }}
    >
      <span>Sort by</span>
      <div className="sort-select-wrap">
        <button
          className="sort-select-trigger"
          type="button"
          ref={triggerRef}
          aria-label={`Sort stays. Current order: ${selectedOption.label}`}
          aria-expanded={open}
          aria-controls="sort-options-menu"
          onClick={() => setOpen((current) => !current)}
        >
          <span className="sort-trigger-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M4.5 7h15M7.5 12h9M10 17h4"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="sort-trigger-label">{selectedOption.label}</span>
          <svg className="sort-trigger-chevron" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="m5.5 7.5 4.5 4.5 4.5-4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        {open && (
          <div className="sort-options" id="sort-options-menu" role="group" aria-label="Choose a sort order">
            <div className="sort-popover-heading">
              <span>Sort stays</span>
              <span>3 options</span>
            </div>
            {SORT_OPTIONS.map((option) => {
              const isSelected = sortBy === option.value;

              return (
                <button
                  className={isSelected ? "sort-option selected" : "sort-option"}
                  type="button"
                  key={option.value}
                  aria-pressed={isSelected}
                  onClick={() => {
                    onChange(option.value);
                    closeMenu();
                  }}
                >
                  <span className={`sort-option-icon ${option.value}`} aria-hidden="true">
                    {option.icon}
                  </span>
                  <span className="sort-option-copy">
                    <span className="sort-option-label">{option.label}</span>
                    <span className="sort-option-detail">{option.detail}</span>
                  </span>
                  <span className="sort-option-check" aria-hidden="true">
                    {isSelected ? "\u2713" : ""}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function Home() {
  const location = useLocation();
  const createdPropertyId = location.state?.createdPropertyId;
  const createdNotice = location.state?.createdNotice;
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [query, setQuery] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [savedIds, setSavedIds] = useState(readSavedProperties);
  const [sortBy, setSortBy] = useState("recommended");
  const [heroImageIndex, setHeroImageIndex] = useState(0);
  let user = null;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    const slideshowTimer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        setHeroImageIndex((current) => (current + 1) % HERO_IMAGES.length);
      }
    }, 6500);

    return () => window.clearInterval(slideshowTimer);
  }, []);
  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    localStorage.removeItem("user");
  }

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/properties")
      .then((res) => {
        const nextProperties = [...res.data];
        const createdIndex = nextProperties.findIndex(
          (property) => property._id === createdPropertyId
        );

        if (createdIndex > 0) {
          nextProperties.unshift(nextProperties.splice(createdIndex, 1)[0]);
        }

        setProperties(nextProperties);
      })
      .catch(() =>
        setError(
          "Could not load listings. Check that the backend and database are running."
        )
      )
      .finally(() => setLoading(false));
  }, [createdPropertyId]);

  useEffect(() => {
    localStorage.setItem("savedProperties", JSON.stringify(savedIds));
  }, [savedIds]);

  const destinations = [
    ...new Set(
      properties
        .map((property) => property.location?.split(",")[0].trim())
        .filter(Boolean)
    ),
  ].slice(0, 5);

  const normalizedQuery = query.trim().toLowerCase();
  const filteredProperties = properties
    .filter((property) => {
      const searchableText = `${property.title || ""} ${property.location || ""}`.toLowerCase();
      const matchesQuery = searchableText.includes(normalizedQuery);
      const matchesPrice =
        !maxPrice || Number(property.price) <= Number(maxPrice);
      const matchesSaved =
        !showSavedOnly || savedIds.includes(property._id);

      return matchesQuery && matchesPrice && matchesSaved;
    })
    .sort((a, b) => {
      if (sortBy === "price-low") return Number(a.price) - Number(b.price);
      if (sortBy === "price-high") return Number(b.price) - Number(a.price);
      return 0;
    });

  const propertiesByCity = new Map();
  filteredProperties.forEach((property) => {
    const city = property.location?.split(",")[0].trim() || "Other stays";
    if (!propertiesByCity.has(city)) propertiesByCity.set(city, []);
    propertiesByCity.get(city).push(property);
  });

  const cityGroups = Array.from(propertiesByCity, ([city, cityProperties]) => ({
    city,
    properties: cityProperties,
  }));
  const dehradunGroup = cityGroups.find(
    (group) => group.city.toLowerCase() === "dehradun"
  );
  const repeatedCityGroups = cityGroups.filter(
    (group) => group.properties.length > 1 && group.city.toLowerCase() !== "dehradun"
  );
  const visibleCities = new Set([
    ...(dehradunGroup ? [dehradunGroup.city.toLowerCase()] : []),
    ...repeatedCityGroups.map((group) => group.city.toLowerCase()),
  ]);
  const remainingProperties = cityGroups
    .filter((group) => !visibleCities.has(group.city.toLowerCase()))
    .flatMap((group) => group.properties);
  const propertySections = [
    ...(dehradunGroup
      ? [{
          title: "Available in Dehradun this weekend",
          properties: dehradunGroup.properties,
        }]
      : []),
    ...repeatedCityGroups.map((group) => ({
      title: "Available in " + group.city + " this weekend",
      properties: group.properties,
    })),
    ...(remainingProperties.length
      ? [{
          title: dehradunGroup || repeatedCityGroups.length
            ? "More stays to explore this weekend"
            : "Stays to explore this weekend",
          properties: remainingProperties,
        }]
      : []),
  ];

  const toggleSaved = (propertyId) => {
    setSavedIds((current) =>
      current.includes(propertyId)
        ? current.filter((id) => id !== propertyId)
        : [...current, propertyId]
    );
  };

  const clearFilters = () => {
    setQuery("");
    setMaxPrice("");
    setShowSavedOnly(false);
    setSortBy("recommended");
  };

  const deleteProperty = async (propertyId) => {
    if (!window.confirm("Delete this listing?")) return;
    setActionError("");

    try {
      await axios.delete(
        `http://localhost:5000/api/properties/${propertyId}`,
        { headers: authHeader() }
      );
      setProperties((current) =>
        current.filter((property) => property._id !== propertyId)
      );
      setSavedIds((current) => current.filter((id) => id !== propertyId));
    } catch {
      setActionError("Could not delete this listing. Please try again.");
    }
  };

  return (
    <main className="discover-page">
      <section className="discover-hero">
        <div className="hero-slideshow" aria-hidden="true">
          {HERO_IMAGES.map((image, index) => (
            <img
              className={index === heroImageIndex ? "hero-slide active" : "hero-slide"}
              key={image}
              src={image}
              alt=""
            />
          ))}
        </div>
        <div className="hero-copy">
          <p className="hero-eyebrow">A little space to get away</p>
          <h1>Find a stay<br />that feels like yours.</h1>
          <p className="hero-description">
            From slow weekends to big adventures, find a place worth the trip.
          </p>

          <form
            className="hero-search"
            onSubmit={(event) => event.preventDefault()}
          >
            <label className="search-field">
              <span>Destination</span>
              <input
                type="search"
                placeholder="Where do you want to go?"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
            <label className="search-field search-field-price">
              <span>Max price per night</span>
              <input
                type="number"
                min="0"
                placeholder="Any price"
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
              />
            </label>
            <button className="search-button" type="submit">
              <span aria-hidden="true">⌕</span>
              Search stays
            </button>
          </form>
        </div>
        <div className="hero-slide-controls" aria-label="Choose a featured photo">
          {HERO_IMAGES.map((image, index) => (
            <button
              className={index === heroImageIndex ? "active" : ""}
              type="button"
              key={image}
              aria-label={"Show featured photo " + (index + 1)}
              aria-pressed={index === heroImageIndex}
              onClick={() => setHeroImageIndex(index)}
            />
          ))}
        </div>
      </section>

      <section className="listing-section" id="stays">
        <div className="listing-toolbar">
          <div className="listing-heading">
            <div>
              <p className="section-kicker">Stays for every kind of journey</p>
              <h2>Explore available stays</h2>
              <p className="results-count">
                {filteredProperties.length}{" "}
                {filteredProperties.length === 1 ? "property" : "properties"} available
              </p>
            </div>
            <div className="listing-tools">
              <SortControl sortBy={sortBy} onChange={setSortBy} />
              <button
                className={
                  showSavedOnly ? "saved-filter active" : "saved-filter"
                }
                onClick={() => setShowSavedOnly((current) => !current)}
                type="button"
                aria-pressed={showSavedOnly}
              >
                <span aria-hidden="true">{showSavedOnly ? "♥" : "♡"}</span>
                Saved ({savedIds.length})
              </button>
            </div>
          </div>
          <div className="destination-filter">
            <span className="destination-filter-label">Destination</span>
            <div className="destination-chips" aria-label="Filter by destination">
              <button
                className={!query ? "destination-chip active" : "destination-chip"}
                onClick={() => setQuery("")}
                type="button"
              >
                All places
              </button>
              {destinations.map((destination) => (
                <button
                  className={
                    query.toLowerCase() === destination.toLowerCase()
                      ? "destination-chip active"
                      : "destination-chip"
                  }
                  key={destination}
                  onClick={() => setQuery(destination)}
                  type="button"
                >
                  {destination}
                </button>
              ))}
            </div>
          </div>
        </div>

        {createdNotice && (
          <p className="listing-message success-message" role="status">
            {createdNotice}
          </p>
        )}
        {error && <p className="listing-message error-message" role="alert">{error}</p>}
        {actionError && (
          <p className="listing-message error-message" role="alert">
            {actionError}
          </p>
        )}
        {loading && (
          <p className="listing-message" role="status">Finding lovely places…</p>
        )}

        {!loading && !error && propertySections.map((section, sectionIndex) => (
          <section className="stay-destination-section" key={section.title}>
            <div className="stay-row-heading">
              <h3>{section.title}</h3>
              <button
                className="stay-row-next"
                type="button"
                aria-label={"Scroll " + section.title}
                onClick={() => {
                  document.getElementById("stay-row-" + sectionIndex)?.scrollBy({
                    left: 560,
                    behavior: "smooth",
                  });
                }}
              >
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
            <div className="stay-grid stay-row" id={"stay-row-" + sectionIndex}>
              {section.properties.map((property) => {
                const isSaved = savedIds.includes(property._id);

                return (
                  <article className="stay-card" key={property._id}>
                    <div className="stay-photo">
                      <Link
                        className="stay-photo-link"
                        to={"/property/" + property._id}
                        aria-label={"View " + property.title}
                      >
                        <img
                          src={property.images?.[0] || FALLBACK_IMAGE}
                          onError={(event) => {
                            event.currentTarget.onerror = null;
                            event.currentTarget.src = FALLBACK_IMAGE;
                          }}
                          alt={property.title}
                        />
                      </Link>
                      <button
                        className={isSaved ? "save-button saved" : "save-button"}
                        type="button"
                        onClick={() => toggleSaved(property._id)}
                        aria-label={
                          isSaved ? "Remove from saved stays" : "Save this stay"
                        }
                        aria-pressed={isSaved}
                      >
                        {isSaved ? "\u2665" : "\u2661"}
                      </button>
                    </div>

                    <div className="stay-card-content">
                      <Link
                        className="stay-title"
                        to={"/property/" + property._id}
                      >
                        {property.title}
                      </Link>
                      <p className="stay-location">{property.location}</p>
                      <p className="stay-price">
                        <strong>
                          {"\u20B9" + Number(property.price).toLocaleString("en-IN")}
                        </strong>{" "}
                        <span>per night</span>
                      </p>

                      {user?.role === "admin" && (
                        <div className="admin-actions">
                          <Link to={"/edit/" + property._id}>Edit listing</Link>
                          <button
                            type="button"
                            onClick={() => deleteProperty(property._id)}
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
        {!loading && !error && filteredProperties.length === 0 && (
          <div className="empty-state">
            <span className="empty-state-icon" aria-hidden="true">⌕</span>
            <h3>No stays found</h3>
            <p>Try a different destination or clear your filters.</p>
            <button type="button" onClick={clearFilters}>Clear filters</button>
          </div>
        )}

        {error && (
          <button className="retry-button" type="button" onClick={() => {
            setError("");
            setLoading(true);
            axios
              .get("http://localhost:5000/api/properties")
              .then((res) => setProperties(res.data))
              .catch(() => setError("Could not load listings. Check that the backend and database are running."))
              .finally(() => setLoading(false));
          }}>
            Try again
          </button>
        )}
      </section>
    </main>
  );
}

export default Home;
