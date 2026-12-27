import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import PostCard from "../components/PostCard";

export default function Profile() {
  const { userId } = useParams();
  const { user: viewer } = useAuth();

  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const isOwnProfile = viewer?._id === userId;

  const load = async () => {
    try {
      const [p, items] = await Promise.all([
        api.get(`/users/${userId}`),
        api.get(`/users/${userId}/posts`),
      ]);

      setProfile(p.data.user);
      setPosts(items.data.posts);
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  useEffect(() => {
    setError("");
    setProfile(null);
    setPosts([]);
    load();
  }, [userId]);

  const follow = async () => {
    setBusy(true);

    try {
      const { data } = await api.post(`/users/${userId}/follow`);

      setProfile((p) => ({
        ...p,
        isFollowing: data.following,
        followersCount: data.followersCount,
      }));
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  if (error) {
    return (
      <main className="narrow-page">
        <div className="notice-error">{error}</div>
      </main>
    );
  }

  if (!profile) {
    return <p className="center-state">Loading profile…</p>;
  }

  return (
    <main className="narrow-page">
      <section className="profile-card">
        <div className="profile-avatar">
          {profile.name
            .split(" ")
            .map((x) => x[0])
            .slice(0, 2)
            .join("")
            .toUpperCase()}
        </div>

        <div className="profile-info">
          <h1>{profile.name}</h1>
          <p className="muted">@{profile.username}</p>

          {profile.bio && <p>{profile.bio}</p>}

          <div className="profile-stats">
            <span>
              <b>{profile.followersCount}</b> followers
            </span>
            <span>
              <b>{profile.followingCount}</b> following
            </span>
            <span>
              <b>{posts.length}</b> posts
            </span>
          </div>
        </div>

        {!isOwnProfile && (
          <button
            className={profile.isFollowing ? "button button-outline" : "button"}
            disabled={busy}
            onClick={follow}>
            {profile.isFollowing ? "Following" : "Follow"}
          </button>
        )}
      </section>

      <div className="section-heading profile-post-heading">
        <h2>Posts</h2>
      </div>

      {posts.length > 0 ? (
        posts.map((post) => (
          <PostCard
            key={post._id}
            post={post}
            onChange={(deleted) => {
              if (deleted) {
                setPosts((p) => p.filter((x) => x._id !== deleted));
              }
            }}
          />
        ))
      ) : (
        <div className="empty-state">
          <h2>No posts yet</h2>

          {isOwnProfile ? (
            <>
              <p>You haven't shared anything yet.</p>

              <Link to="/create" className="button">
                Create Your First Post
              </Link>
            </>
          ) : (
            <p>This profile hasn't shared anything.</p>
          )}
        </div>
      )}
    </main>
  );
}
