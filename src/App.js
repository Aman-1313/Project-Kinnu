import { useEffect, useState } from "react";
import "./App.css";


import { db, storage } from "./services/firebase";
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

function App() {
  const [items, setItems] = useState([]);
  const [caption, setCaption] = useState("");
  const [note, setNote] = useState("");
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);



  // Fetch memories
  useEffect(() => {
    const q = query(collection(db, "memories"), orderBy("createdAt", "desc"));

    return onSnapshot(q, (snapshot) => {
      setItems(
        snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }))
      );
    });
  }, []);

  // Add memory
  const addItem = async () => {
    if (!image || !caption.trim()) return;

    setLoading(true);

    const imageRef = ref(storage, `memories/${Date.now()}-${image.name}`);
    await uploadBytes(imageRef, image);
    const imageUrl = await getDownloadURL(imageRef);

    await addDoc(collection(db, "memories"), {
      caption,
      note,
      imageUrl,
      createdAt: serverTimestamp(),
    });

    setCaption("");
    setNote("");
    setImage(null);
    setLoading(false);
  };

  return (
    <div className="App">
      {/* Proposal Section */}
      <div className="proposal">
      {/* Blog Header */}
      <img src="/prop.png" alt="Proposal" className="proposal-image" />
      <header className="blog-header">
        <h1>Aman & Kiran’s Blog</h1>
        <p>Our shared memories and moments</p>
      </header>
      </div>



      {/* Upload Form */}
      <div className="form">
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setImage(e.target.files[0])}
        />

        <input
          type="text"
          placeholder="Caption"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
        />

        <textarea
          placeholder="Write something..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />

        <button onClick={addItem} disabled={loading}>
          {loading ? "Saving..." : "Add Memory"}
        </button>
      </div>

      {/* Gallery */}
      <div className="gallery">
        {items.length === 0 && <p>No memories yet.</p>}

        {items.map((item) => (
          <div key={item.id} className="card">
            <img src={item.imageUrl} alt={item.caption} />
            <h3>{item.caption}</h3>
            {item.note && <p>{item.note}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
