import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api, { getErrorMessage } from "../services/api";
import PostCard from "../components/PostCard";
export default function Feed() {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { user } = useAuth();
  const load = async (next = 1) => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get(`/posts?page=${next}&limit=8`);
      setPosts((p) => (next === 1 ? data.posts : [...p, ...data.posts]));
      setPage(next);
      setHasMore(data.pagination.hasMore);
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load(1);
  }, []);
  return (
    <main className="layout">
      <aside className="side-card">
        <div className="side-icon">✳</div>
        <h2>Make room for good things.</h2>
        <p className="muted">
          Share a thought, discover people, and join the conversation.
        </p>
        {user ? (
          <Link to="/create" className="button full-button">
            Create a post
          </Link>
        ) : (
          <Link to="/login" className="button full-button">
            Join the community
          </Link>
        )}
      </aside>
      <section className="feed-column">
        <div className="section-heading">
          <div>
            <p className="eyebrow">YOUR COMMUNITY</p>
            <h1>Community feed</h1>
          </div>
          <span className="live-pill">● Public</span>
        </div>
        {error && <div className="notice-error">{error}</div>}
        {posts.map((post) => (
          <PostCard
            key={post._id}
            post={post}
            onChange={(deleted) =>
              deleted
                ? setPosts((p) => p.filter((x) => x._id !== deleted))
                : null
            }
          />
        ))}
        {!loading && posts.length === 0 && (
          <div className="empty-state">
            <div>✳</div>
            <h2>It's quiet here</h2>
            <p>Be the first to share something with the community.</p>
            {user && (
              <Link to="/create" className="button">
                Create a post
              </Link>
            )}
          </div>
        )}
        {loading && <p className="center-state">Loading the feed…</p>}
        {hasMore && !loading && (
          <button
            className="button button-outline full-button"
            onClick={() => load(page + 1)}>
            Load more posts
          </button>
        )}
      </section>
      <aside className="right-note">
        <div className="note-card">
          <h3>Be kind. Be curious.</h3>
          <p>
            Good conversations start with respect. Share thoughtfully and make
            space for others.
          </p>
        </div>
        <p className="footer-note">Gather · Mini Social Application</p>
      </aside>
    </main>
  );
}
