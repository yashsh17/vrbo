import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { authHeader } from "../utils/authHeader";

function EditProperty() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [price, setPrice] = useState("");

  // property ka data load karna
  useEffect(() => {
    axios
      .get("http://localhost:5000/api/properties")
      .then((res) => {
        const property = res.data.find((p) => p._id === id);
        if (property) {
          setTitle(property.title);
          setLocation(property.location);
          setPrice(property.price);
        }
      });
  }, [id]);

  const handleUpdate = async (e) => {
    e.preventDefault();

    await axios.put(
      `http://localhost:5000/api/properties/${id}`,
      { title, location, price },
      { headers: authHeader() }
    );

    alert("Property updated");
    navigate("/");
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Edit Property</h2>

      <form onSubmit={handleUpdate}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title"
        />
        <br /><br />

        <input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Location"
        />
        <br /><br />

        <input
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="Price"
        />
        <br /><br />

        <button type="submit">Update</button>
      </form>
    </div>
  );
}

export default EditProperty;
