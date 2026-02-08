import { useEffect, useRef, useState } from "react";
import "./App.css";

import confetti from "canvas-confetti";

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

  // Proposal state
  const [loved, setLoved] = useState(false);
  const noRef = useRef(null);

  const moveCheckbox = () => {
    if (!noRef.current) return;

    const x = Math.random() * 200 - 100;
    const y = Math.random() * 120 - 60;

    noRef.current.style.transform = `translate(${x}px, ${y}px)`;
  };

  const handleLoveClick = async () => {
    if (loved) return;

    setLoved(true);

    // 🎉 Confetti
    confetti({
      particleCount: 150,
      spread: 80,
      origin: { y: 0.6 },
    });

    // 💾 Save response to Firestore
    await addDoc(collection(db, "loveResponses"), {
      response: "I love you too",
      createdAt: serverTimestamp(),
    });
  };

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
      <h1>Since it is Propose day!</h1>

      <div className="proposal">
        <h2>I love you ❤️</h2>

        <label className={`option ${loved ? "selected" : ""}`}>
          <input
            type="checkbox"
            checked={loved}
            onChange={handleLoveClick}
          />
          I love you too
        </label>

        <label
          ref={noRef}
          className="option no-option"
          onMouseEnter={moveCheckbox}
        >
          <input type="checkbox" />
          I don’t love you
        </label>

        {loved && <div className="hearts">❤️ ❤️ ❤️</div>}
      </div>

      {/* Blog Header */}
      <header className="blog-header">
        <h1>Aman & Kiran’s Blog</h1>
        <p>Our shared memories and moments</p>
      </header>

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
