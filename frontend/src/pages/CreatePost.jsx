import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ImagePlus, X } from "lucide-react";
import api, { getErrorMessage } from "../services/api";
export default function CreatePost() {
  const [text, setText] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const choose = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be 5 MB or smaller.");
      return;
    }
    setImage(file);
    setPreview(URL.createObjectURL(file));
    setError("");
  };
  const submit = async (e) => {
    e.preventDefault();
    if (!text.trim() && !image) {
      setError("Write something or attach an image.");
      return;
    }
    const body = new FormData();
    body.append("text", text);
    if (image) body.append("image", image);
    setBusy(true);
    setError("");
    try {
      await api.post("/posts", body);
      navigate("/");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="narrow-page">
      <div className="page-heading">
        <p className="eyebrow">SHARE A MOMENT</p>
        <h1>Create a post</h1>
        <p className="muted">What's happening in your world?</p>
      </div>
      <form className="composer-card" onSubmit={submit}>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={2000}
          placeholder="Write something worth sharing…"
          rows={7}
        />
        <div className="composer-bottom">
          <label className="upload-label">
            <ImagePlus size={19} /> Add an image
            <input type="file" accept="image/*" onChange={choose} hidden />
          </label>
          <span className="muted">{text.length}/2000</span>
        </div>
        {preview && (
          <div className="preview-wrap">
            <img src={preview} alt="Selected preview" />
            <button
              type="button"
              className="remove-preview"
              onClick={() => {
                URL.revokeObjectURL(preview);
                setPreview("");
                setImage(null);
              }}>
              <X size={17} />
            </button>
          </div>
        )}
        {error && <p className="inline-error">{error}</p>}
        <button className="button full-button" disabled={busy}>
          {busy ? "Publishing…" : "Publish post"}
        </button>
      </form>
    </main>
  );
}
