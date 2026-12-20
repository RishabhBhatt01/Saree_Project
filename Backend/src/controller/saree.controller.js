const fs = require("fs");
const cloudinary = require("../config/cloudinary");
const sareeModel = require("../models/saree.model");
const { MAIN_CATEGORIES } = sareeModel;

// Old sarees have no isActive field, so match "not false"
const visible = { isActive: { $ne: false } };

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const SORTS = {
  new: { createdAt: -1, _id: -1 },
  "price-asc": { price: 1, _id: 1 },
  "price-desc": { price: -1, _id: -1 },
};

const MAX_EXTRA_IMAGES = 5;

// Upload one multer file to Cloudinary, then delete the temp file
const uploadToCloud = async (file) => {
  try {
    const result = await cloudinary.uploader.upload(file.path, {
      resource_type: "image",
      folder: "saree",
    });
    return result.secure_url;
  } finally {
    fs.unlink(file.path, () => {});
  }
};

// removeImages can arrive as a JSON string, a single string, or repeated fields
const parseList = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value.map(String);
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.map(String) : [String(parsed)];
  } catch {
    return [String(value)];
  }
};

const sareeController = async (req, res) => {
  try {
    const { name, price, fabric, mainCategory, category, description, stock } =
      req.body;
    const cover = req.files?.sareeImg?.[0];
    const extras = req.files?.images || [];

    if (!cover) {
      return res.status(400).json({ message: "Cover image is required" });
    }
    if (!MAIN_CATEGORIES.includes(mainCategory)) {
      return res.status(400).json({ message: "Choose a main category" });
    }

    const sareeImg = await uploadToCloud(cover);
    const images = [];
    for (const f of extras.slice(0, MAX_EXTRA_IMAGES)) {
      images.push(await uploadToCloud(f));
    }

    const saree = await sareeModel.create({
      name,
      price,
      fabric,
      mainCategory,
      category,
      description,
      stock,
      sareeImg,
      images,
    });
    res.status(201).json({ message: "Saree stored Successfully", saree });
  } catch (error) {
    console.log(error);
    res.status(400).json({ message: "error in controller" });
  }
};

const PAGE_SIZE = 12;

// One sample image (newest product) and a count for each value of a field
const groupBy = (field, match) =>
  sareeModel.aggregate([
    { $match: { ...match, [field]: { $nin: [null, ""] } } },
    { $sort: { createdAt: -1 } },
    {
      $group: {
        _id: `$${field}`,
        image: { $first: "$sareeImg" },
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1, _id: 1 } },
  ]);

const toCard = (row) => ({ name: row._id, image: row.image, count: row.count });

const getSarees = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const scope = { ...visible };
    if (req.query.main) scope.mainCategory = String(req.query.main);

    const filter = { ...scope };
    if (req.query.fabric) filter.fabric = String(req.query.fabric);
    if (req.query.category) filter.category = String(req.query.category);

    // Search by name, fabric or either category (case-insensitive)
    const q = String(req.query.q || "").trim().slice(0, 60);
    if (q) {
      const rx = new RegExp(escapeRegex(q), "i");
      filter.$or = [
        { name: rx },
        { fabric: rx },
        { category: rx },
        { mainCategory: rx },
      ];
    }

    const sort = SORTS[req.query.sort] || SORTS.new;

    const [saree, totalSarees, fabrics, mainRows, subRows] = await Promise.all([
      sareeModel
        .find(filter)
        .sort(sort)
        .skip((page - 1) * PAGE_SIZE)
        .limit(PAGE_SIZE),
      sareeModel.countDocuments(filter),
      sareeModel.distinct("fabric", scope),
      groupBy("mainCategory", visible),
      groupBy("category", scope),
    ]);

    // Keep main categories in the order of the list, not by count
    const mainCategories = mainRows
      .map(toCard)
      .sort(
        (a, b) =>
          MAIN_CATEGORIES.indexOf(a.name) - MAIN_CATEGORIES.indexOf(b.name)
      );

    const totalPages = Math.ceil(totalSarees / PAGE_SIZE);

    res.status(200).json({
      saree,
      fabrics: fabrics.filter(Boolean),
      mainCategories,
      categories: subRows.map(toCard),
      currentPage: page,
      totalSarees,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    });
  } catch (error) {
    console.log(error);
    res.status(400).json({ error: "Error in saree controller" });
  }
};

const getOneSaree = async (req, res) => {
  try {
    const saree = await sareeModel.findOne({ _id: req.params.id, ...visible });
    if (!saree) return res.status(404).json({ error: "Saree not found" });
    res.status(200).json({ saree });
  } catch (error) {
    res.status(400).json({ error: "error in saree controller" });
  }
};

const updateSaree = async (req, res) => {
  try {
    const { name, price, fabric, mainCategory, category, description, stock } =
      req.body;
    const update = {};

    if (name !== undefined) update.name = name;
    if (fabric !== undefined) update.fabric = fabric;
    if (category !== undefined) update.category = category;
    if (description !== undefined) update.description = description;

    if (mainCategory !== undefined) {
      if (!MAIN_CATEGORIES.includes(mainCategory))
        return res.status(400).json({ error: "Choose a main category" });
      update.mainCategory = mainCategory;
    }
    if (price !== undefined) {
      const p = Number(price);
      if (!Number.isFinite(p) || p < 0)
        return res.status(400).json({ error: "Invalid price" });
      update.price = p;
    }
    if (stock !== undefined) {
      const s = Number(stock);
      if (!Number.isInteger(s) || s < 0)
        return res.status(400).json({ error: "Invalid stock" });
      update.stock = s;
    }

    const existing = await sareeModel.findOne({
      _id: req.params.id,
      ...visible,
    });
    if (!existing) return res.status(404).json({ error: "Saree not found" });

    // Cover image is optional: only replace it if a new file was sent
    const cover = req.files?.sareeImg?.[0];
    if (cover) {
      update.sareeImg = await uploadToCloud(cover);
    }

    // Extra images: remove the ones listed, then add the new uploads
    const toRemove = parseList(req.body.removeImages);
    let images = (existing.images || []).filter((u) => !toRemove.includes(u));

    const newFiles = req.files?.images || [];
    const room = MAX_EXTRA_IMAGES - images.length;
    if (newFiles.length > room) {
      newFiles.forEach((f) => fs.unlink(f.path, () => {}));
      return res.status(400).json({
        error: `You can keep at most ${MAX_EXTRA_IMAGES} extra images (${Math.max(room, 0)} slot(s) left)`,
      });
    }
    for (const f of newFiles) {
      images.push(await uploadToCloud(f));
    }
    update.images = images;

    const saree = await sareeModel.findOneAndUpdate(
      { _id: req.params.id, ...visible },
      update,
      { new: true }
    );
    if (!saree) return res.status(404).json({ error: "Saree not found" });

    res.status(200).json({ message: "Saree updated", saree });
  } catch (error) {
    console.log(error);
    res.status(400).json({ error: "error in updateSaree" });
  }
};

// Soft delete: hidden from the shop, but old orders still show it
const deleteSaree = async (req, res) => {
  try {
    const saree = await sareeModel.findOneAndUpdate(
      { _id: req.params.id, ...visible },
      { isActive: false },
      { new: true }
    );
    if (!saree) return res.status(404).json({ error: "Saree not found" });
    res.status(200).json({ message: "Saree deleted" });
  } catch (error) {
    console.log(error);
    res.status(400).json({ error: "error in deleteSaree" });
  }
};

module.exports = {
  sareeController,
  getSarees,
  getOneSaree,
  updateSaree,
  deleteSaree,
};