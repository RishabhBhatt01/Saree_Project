import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getOneSaree, updateSaree } from "../api/client";
import PageHeader from "../components/PageHeader";
import { inputClass, primaryBtn } from "../components/AuthLayout";
import { MAIN_CATEGORIES } from "../utils/categories";

const labelClass = "mb-1.5 block font-body text-sm";
const fileClass =
  "w-full font-body text-sm file:mr-4 file:cursor-pointer file:rounded-full file:border-0 file:bg-clay file:px-4 file:py-2 file:text-sm file:text-ivory hover:file:bg-clay/90";
const MAX_EXTRA = 5;

export default function AdminEditSaree() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(null);
  const [currentImg, setCurrentImg] = useState("");
  const [file, setFile] = useState(null); // new cover (optional)
  const [existing, setExisting] = useState([]); // saved extra image URLs
  const [removed, setRemoved] = useState([]); // URLs marked for removal
  const [newFiles, setNewFiles] = useState([]); // new extra uploads
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const newPreviews = useMemo(
    () => newFiles.map((f) => URL.createObjectURL(f)),
    [newFiles]
  );
  useEffect(
    () => () => newPreviews.forEach((u) => URL.revokeObjectURL(u)),
    [newPreviews]
  );

  useEffect(() => {
    getOneSaree(id)
      .then((res) => {
        const s = res.data.saree;
        setForm({
          name: s.name ?? "",
          price: s.price ?? "",
          stock: s.stock ?? "",
          fabric: s.fabric ?? "",
          mainCategory: s.mainCategory ?? "",
          category: s.category ?? "",
          description: s.description ?? "",
        });
        setCurrentImg(s.sareeImg || "");
        setExisting(s.images || []);
      })
      .catch(() => setError("Couldn't load this product."));
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const keptCount = existing.length - removed.length;
  const room = MAX_EXTRA - keptCount - newFiles.length;

  const toggleRemove = (url) => {
    setRemoved((prev) =>
      prev.includes(url) ? prev.filter((u) => u !== url) : [...prev, url]
    );
  };

  const handleNewFiles = (e) => {
    const picked = Array.from(e.target.files);
    e.target.value = "";
    if (picked.length > room) {
      setError(
        `Only ${Math.max(room, 0)} more photo(s) fit. Remove some first.`
      );
    } else {
      setError("");
    }
    setNewFiles([...newFiles, ...picked.slice(0, Math.max(room, 0))]);
  };

  const removeNew = (index) => {
    setNewFiles(newFiles.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (keptCount + newFiles.length > MAX_EXTRA) {
      setError(`You can keep at most ${MAX_EXTRA} extra photos.`);
      return;
    }

    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => formData.append(key, value));
    if (file) formData.append("sareeImg", file);
    formData.append("removeImages", JSON.stringify(removed));
    newFiles.forEach((f) => formData.append("images", f));

    setSubmitting(true);
    try {
      await updateSaree(id, formData);
      navigate(`/product/${id}`);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          err.response?.data?.message ||
          "Couldn't update the product."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!form) {
    return (
      <p className="py-20 text-center font-body text-ink/50">
        {error || "Loading…"}
      </p>
    );
  }

  return (
    <div className="bg-weave">
      <div className="mx-auto max-w-xl px-6 py-12">
        <PageHeader
          eyebrow="Admin only"
          title="Edit product"
          subtitle="Changes appear in the shop immediately."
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
            {currentImg && (
              <div className="mb-3 h-28 w-20 overflow-hidden rounded-t-full border border-clay/30 bg-sand">
                <img
                  src={currentImg}
                  alt="Current cover"
                  className="h-full w-full object-cover"
                />
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files[0] || null)}
              className={fileClass}
            />
            <p className="mt-1 font-body text-xs text-ink/50">
              Leave empty to keep the current cover.
            </p>
          </div>

          <div>
            <label className={labelClass}>
              More photos ({keptCount + newFiles.length}/{MAX_EXTRA})
            </label>

            {(existing.length > 0 || newPreviews.length > 0) && (
              <div className="mb-3 flex flex-wrap gap-3">
                {existing.map((url) => {
                  const isRemoved = removed.includes(url);
                  return (
                    <div key={url} className="relative">
                      <div
                        className={`h-24 w-20 overflow-hidden rounded-xl border border-clay/30 bg-sand ${
                          isRemoved ? "opacity-30" : ""
                        }`}
                      >
                        <img
                          src={url}
                          alt="Saved"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleRemove(url)}
                        className="mt-1 block w-full text-center font-body text-xs text-oxblood underline"
                      >
                        {isRemoved ? "Undo" : "Remove"}
                      </button>
                    </div>
                  );
                })}

                {newPreviews.map((src, i) => (
                  <div key={src} className="relative">
                    <div className="h-24 w-20 overflow-hidden rounded-xl border border-dashed border-teal bg-sand">
                      <img
                        src={src}
                        alt={`New ${i + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeNew(i)}
                      className="mt-1 block w-full text-center font-body text-xs text-oxblood underline"
                    >
                      Cancel
                    </button>
                  </div>
                ))}
              </div>
            )}

            <input
              type="file"
              accept="image/*"
              multiple
              disabled={room <= 0}
              onChange={handleNewFiles}
              className={`${fileClass} disabled:opacity-50`}
            />
            <p className="mt-1 font-body text-xs text-ink/50">
              Hold Ctrl (or Cmd) to pick several at once. New photos have a
              teal border.
            </p>
          </div>

          {error && <p className="font-body text-sm text-oxblood">{error}</p>}

          <button type="submit" disabled={submitting} className={primaryBtn}>
            {submitting ? "Saving…" : "Save changes"}
          </button>
          <Link
            to={`/product/${id}`}
            className="block text-center font-body text-sm text-ink/60 hover:underline"
          >
            Cancel
          </Link>
        </form>
      </div>
    </div>
  );
}