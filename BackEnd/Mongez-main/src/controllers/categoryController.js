const ServiceCategory = require("../models/ServiceCategory");

// Create category
exports.createCategory = async (req, res) => {
  const { name } = req.body;
  const exists = await ServiceCategory.findOne({ name });
  if (exists)
    return res.status(400).json({ message: "Category already exists" });

  const category = await ServiceCategory.create({ name });
  return res.success(201, "Category created", { category });
};

// Get all categories
exports.getCategories = async (req, res) => {
  const categories = await ServiceCategory.find();
  return res.success(200, "Categories fetched", { categories });
};

// Delete category
exports.deleteCategory = async (req, res) => {
  const category = await ServiceCategory.findByIdAndDelete(req.params.id);
  if (!category) return res.status(404).json({ message: "Category not found" });

  return res.success(200, "Category deleted", {});
};
