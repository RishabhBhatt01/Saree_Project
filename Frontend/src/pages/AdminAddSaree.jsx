import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createSaree } from "../api/client";
import PageHeader from "../components/PageHeader";
import { inputClass, primaryBtn } from "../components/AuthLayout";
import { MAIN_CATEGORIES } from "../utils/categories";

const labelClass = "mb-1.5 block font-body text-sm";
const fileClass =
  "w-full font-body text-sm file:mr-4 file:cursor-pointer file:rounded-full file:border-0 file:bg-clay file:px-4 file:py-2 file:text-sm file:text-ivory hover:file:bg-clay/90";
const MAX_EXTRA = 5;
const REDIRECT_MS = 3000;

const emptyForm = {
  name: "",
  price: "",
  stock: "",
  fabric: "",
  mainCategory: "",
  category: "",
  description: "",
};

export default function AdminAddSaree() {
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [cover, setCover] = useState(null);
  const [extras, setExtras] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [createdName, setCreatedName] = useState(""); // set after success

  const coverPreview = useMemo(
    () => (cover ? URL.createObjectURL(cover) : ""),
    [cover]
  );
  const extraPreviews = useMemo(
    () => extras.map((f) => URL.createObjectURL(f)),
    [extras]
  );

  useEffect(
    () => () => coverPreview && URL.revokeObjectURL(coverPreview),
    [coverPreview]
  );
  useEffect(
    () => () => extraPreviews.forEach((u) => URL.revokeObjectURL(u)),
    [extraPreviews]
  );

  // After a successful upload, go to the dashboard automatically
  useEffect(() => {
    if (!createdName) return;
    const timer = setTimeout(() => navigate("/admin"), REDIRECT_MS);
    return () => clearTimeout(timer);
  }, [createdName, navigate]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleExtras = (e) => {
    const picked = Array.from(e.target.files);
    e.target.value = ""; // lets the admin pick the same file again later
    const combined = [...extras, ...picked];
    if (combined.length > MAX_EXTRA) {
      setError(`You can add at most ${MAX_EXTRA} extra images.`);
    } else {
      setError("");
    }
    setExtras(combined.slice(0, MAX_EXTRA));
  };

  const removeExtra = (index) => {
    setExtras(extras.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formEl = e.currentTarget;
    setError("");

    if (!cover) {
      setError("Please choose a cover image.");
      return;
    }

    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => formData.append(key, value));
    formData.append("sareeImg", cover);
    extras.forEach((f) => formData.append("images", f));

    setSubmitting(true);
    try {
      await createSaree(formData);
      const savedName = form.name;
      setForm(emptyForm);
      setCover(null);
      setExtras([]);
      formEl.reset();
      setCreatedName(savedName || "Your product");
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't add the product.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-weave">
      <div className="mx-auto max-w-xl px-6 py-12">
        <PageHeader
          eyebrow="Admin only"
          title="Add a product"
          subtitle="This listing appears in the shop immediately."
        />

        <form
          onSubmit={handleSubmit}
          encType="multipart/form-data"
          className="space-y-5 rounded-2xl border border-dashed border-clay/40 bg-ivory p-7"
        >
          <div>
            <label className={labelClass}>Name</label>
            <input
              name="name"
              required
              value={form.name}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Price (₹)</label>
              <input
                name="price"
                type="number"
                min="0"
                required
                value={form.price}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Stock (units)</label>
              <input
                name="stock"
                type="number"
                min="0"
                required
                value={form.stock}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Main category</label>
            <select
              name="mainCategory"
              required
              value={form.mainCategory}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="" disabled>
                Choose one…
              </option>
              {MAIN_CATEGORIES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Sub-category</label>
              <input
                name="category"
                required
                value={form.category}
                onChange={handleChange}
                placeholder="Jacquard, Kora Silk…"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Fabric</label>
              <input
                name="fabric"
                required={form.mainCategory !== "Handicrafts"}
                value={form.fabric}
                onChange={handleChange}
                placeholder="Silk, Cotton…"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Description</label>
            <textarea
              name="description"
              required
              rows={4}
              value={form.description}
              onChange={handleChange}
              className={`${inputClass} !rounded-2xl`}
            />
          </div>

          <div>
            <label className={labelClass}>Cover image</label>
            <input
              type="file"
              accept="image/*"
              required
              onChange={(e) => setCover(e.target.files[0] || null)}
              className={fileClass}
            />
            <p className="mt-1 font-body text-xs text-ink/50">
              Shown on the shop cards and as the first photo on the product page.
            </p>
            {coverPreview && (
              <div className="mt-3 h-28 w-20 overflow-hidden rounded-t-full border border-clay/30 bg-sand">
                <img
                  src={coverPreview}
                  alt="Cover preview"
                  className="h-full w-full object-cover"
                />
              </div>
            )}
          </div>

          <div>
            <label className={labelClass}>
              More photos (optional, up to {MAX_EXTRA})
            </label>
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={extras.length >= MAX_EXTRA}
              onChange={handleExtras}
              className={`${fileClass} disabled:opacity-50`}
            />
            <p className="mt-1 font-body text-xs text-ink/50">
              Hold Ctrl (or Cmd) to pick several at once. {extras.length}/
              {MAX_EXTRA} added.
            </p>
            {extraPreviews.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-3">
                {extraPreviews.map((src, i) => (
                  <div key={src} className="relative">
                    <div className="h-24 w-20 overflow-hidden rounded-xl border border-clay/30 bg-sand">
                      <img
                        src={src}
                        alt={`Extra ${i + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeExtra(i)}
                      className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-oxblood text-xs text-ivory"
                      aria-label="Remove photo"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {error && <p className="font-body text-sm text-oxblood">{error}</p>}

          <button type="submit" disabled={submitting} className={primaryBtn}>
            {submitting ? "Adding…" : "Add product"}
          </button>
        </form>
      </div>

      {/* Success popup */}
      {createdName && (
        <div
          role="alert"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 px-6"
        >
          <div className="w-full max-w-sm rounded-2xl border border-dashed border-clay/50 bg-ivory p-8 text-center shadow-2xl">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-teal text-2xl text-ivory">
              ✓
            </div>
            <h2 className="font-display text-2xl">Product added</h2>
            <p className="mt-2 font-body text-sm text-ink/70">
              <span className="font-medium text-clay">{createdName}</span> is
              now live in the shop.
            </p>
            <p className="mt-1 font-body text-xs text-ink/50">
              Taking you to the dashboard…
            </p>

            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => navigate("/admin")}
                className="rounded-full bg-teal px-6 py-2.5 font-body text-sm text-ivory hover:bg-teal-dark"
              >
                Go to dashboard
              </button>
              <button
                type="button"
                onClick={() => setCreatedName("")}
                className="font-body text-sm text-clay underline"
              >
                Add another product
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}