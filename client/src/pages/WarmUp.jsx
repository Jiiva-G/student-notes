// pages/WarmUp.jsx: Level 1 of the lab (React only, no backend needed)
import { useEffect, useState } from "react";

// 1a. useState: a like button
function LikeButton() {
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(12);

  const toggle = () => {
    setLiked(!liked);
    setCount(liked ? count - 1 : count + 1);
  };

  return (
    <div className="card">
      <h3>1a · Like button (useState)</h3>
      <button className={`btn ${liked ? "btn-primary" : ""}`} onClick={toggle}>
        {liked ? "Liked" : "Like"} · {count}
      </button>
    </div>
  );
}

// 1b. useEffect: load users from a free practice API once
function UsersList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("https://jsonplaceholder.typicode.com/users")
      .then((res) => {
        if (!res.ok) throw new Error("Request failed"); // fetch does not throw on 4xx/5xx
        return res.json();
      })
      .then((data) => setUsers(data))
      .catch(() => setError("Could not load users"))
      .finally(() => setLoading(false));
  }, []); // [] = run once when the page opens

  return (
    <div className="card">
      <h3>1b · Users from an API (useEffect)</h3>
      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}
      <ul className="plain-list">
        {users.map((u) => (
          <li key={u.id}>
            <b>{u.name}</b> · {u.email}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function WarmUp() {
  return (
    <section>
      <h1>Level 1 · React warm-up</h1>
      <div className="grid">
        <LikeButton />
        <UsersList />
      </div>
    </section>
  );
}
