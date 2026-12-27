import { useRef, useState } from "react";
import { Heart, MessageCircle, Trash2, Send } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";

const initials = (name = "U") =>
  name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export default function PostCard({ post: initialPost, onChange }) {
  const [post, setPost] = useState(initialPost);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const { user } = useAuth();
  const navigate = useNavigate();
  const commentInputRef = useRef(null);

  const liked = post.likes?.some((person) => person._id === user?._id);

  const requireLogin = () => {
    navigate("/login");
  };

  const toggleLike = async () => {
    if (!user) {
      requireLogin();
      return;
    }

    try {
      const { data } = await api.post(`/posts/${post._id}/like`);

      setPost((p) => ({
        ...p,
        likes: data.liked
          ? [...(p.likes || []), { _id: user._id, username: user.username }]
          : p.likes.filter((x) => x._id !== user._id),
      }));
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  const handleCommentClick = () => {
    if (!user) {
      requireLogin();
      return;
    }

    commentInputRef.current?.focus();
  };

  const addComment = async (e) => {
    e.preventDefault();

    if (!user) {
      requireLogin();
      return;
    }

    if (!comment.trim()) return;

    setBusy(true);
    setError("");

    try {
      const { data } = await api.post(`/posts/${post._id}/comments`, {
        text: comment,
      });

      setPost(data.post);
      setComment("");
      onChange?.();
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const deleteComment = async (id) => {
    try {
      await api.delete(`/posts/${post._id}/comments/${id}`);

      setPost((p) => ({
        ...p,
        comments: p.comments.filter((c) => c._id !== id),
      }));
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  const deletePost = async () => {
    if (!window.confirm("Delete this post permanently?")) return;

    try {
      await api.delete(`/posts/${post._id}`);
      onChange?.(post._id);
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  return (
    <article className="post-card">
      <div className="post-head">
        <div className="author">
          <div className="avatar">{initials(post.author?.name)}</div>

          <div>
            <Link to={`/profile/${post.author?._id}`} className="author-name">
              {post.author?.name}
            </Link>

            <div className="muted">
              @{post.author?.username} ·{" "}
              {new Date(post.createdAt).toLocaleDateString()}
            </div>
          </div>
        </div>

        {user?._id === post.author?._id && (
          <button
            className="icon-button danger"
            title="Delete post"
            onClick={deletePost}>
            <Trash2 size={17} />
          </button>
        )}
      </div>

      {post.text && <p className="post-text">{post.text}</p>}

      {post.imageUrl && (
        <img className="post-image" src={post.imageUrl} alt="Post attachment" />
      )}

      <div className="post-stats">
        <span>{post.likes?.length || 0} likes</span>
        <span>{post.comments?.length || 0} comments</span>
      </div>

      <div className="post-actions">
        <button
          className={liked ? "action active" : "action"}
          onClick={toggleLike}>
          <Heart size={19} fill={liked ? "currentColor" : "none"} />
          Like
        </button>

        <button type="button" className="action" onClick={handleCommentClick}>
          <MessageCircle size={19} />
          Comment
        </button>
      </div>

      <div className="comments" id={`comments-${post._id}`}>
        {post.comments?.map((item) => (
          <div className="comment" key={item._id}>
            <div>
              <Link to={`/profile/${item.user?._id}`} className="comment-user">
                @{item.user?.username}
              </Link>

              <span>{item.text}</span>
            </div>

            {item.user?._id === user?._id && (
              <button
                className="text-button"
                onClick={() => deleteComment(item._id)}>
                Delete
              </button>
            )}
          </div>
        ))}
      </div>

      {user && (
        <form className="comment-form" onSubmit={addComment}>
          <input
            ref={commentInputRef}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Write a comment…"
            maxLength={500}
          />

          <button
            className="send-button"
            disabled={busy || !comment.trim()}
            aria-label="Send comment">
            <Send size={17} />
          </button>
        </form>
      )}

      {error && <p className="inline-error">{error}</p>}
    </article>
  );
}
