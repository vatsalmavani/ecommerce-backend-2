const categoryService = require("../services/categoryService");

async function getAllCategories(req, res) {
  const categories = await categoryService.getAllCategories();
  return res.json({
    success: true,
    data: categories,
  });
}

async function getCategoryById(req, res) {
  const id = req.params.id;
  const result = await categoryService.getCategoryById(id);

  if (result.length === 0) {
    return res.status(404).json({
      success: false,
      message: "Category not found",
    });
  }
  return res.json({
    success: true,
    data: result[0],
  });
}

async function addCategory(req, res) {
  const result = await categoryService.addCategory(req.body);
  return res.status(200).json({
    success: true,
    data: result,
  });
}

async function confirmImageUpload(req, res) {
  const id = req.params.id;

  const affectedRows = await categoryService.confirmImageUploadS3(id);

  if (affectedRows === 0) {
    return res.status(200).json({
      success: true,
      message: "Category already added",
    });
  }
  return res.status(201).json({
    success: true,
  });
}

async function deleteCategory(req, res) {
  const id = req.params.id;
  const affectedRows = await categoryService.deleteCategory(id);

  if (affectedRows === 0) {
    return res.status(404).json({
      success: false,
      message: "Category not found",
    });
  }
  return res.sendStatus(204);
}

async function updateCategory(req, res) {
  const id = req.params.id;
  const category = req.body;

  const affectedRows = await categoryService.updateCategory(id, category);

  if (affectedRows > 0) {
    return res.json({
      success: true,
      message: "Category updated successfully",
    });
  }
  return res.status(404).json({
    success: false,
    message: "Category not found",
  });
}

module.exports = {
  getAllCategories,
  getCategoryById,
  addCategory,
  confirmImageUpload,
  deleteCategory,
  // updateCategory,
};
