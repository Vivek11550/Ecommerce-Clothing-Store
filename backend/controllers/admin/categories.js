const { CATEGORY_LEVEL, STATUS } = require("../../lib/constants");
const Category = require("../../models/Category");
const { v4: uuidv4 } = require("uuid");
const { unlinkAsync, buildCategoryTree } = require("../../lib/util");
const Product = require("../../models/Product");

const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({
      status: { $ne: STATUS.DELETED },
    }).lean();
    req.successResponse = {
      message: "Categories retrieved successfully.",
      data: categories,
    };

    return next();
  } catch (error) {
    return next({
      message: error.message || "An error occurred while fetching categories.",
      status: 500,
    });
  }
};

const getCategoryById = async (req, res, next) => {
  try {
    const { _id } = req.params;

    const category = await Category.findOne({
      _id,
      status: { $ne: STATUS.DELETED },
    }).lean();

    if (!category) {
      return next({
        message: `Category with ID ${_id} not found.`,
        status: 404,
      });
    }

    req.successResponse = {
      message: "Category retrieved successfully.",
      data: category,
    };

    return next();
  } catch (error) {
    return next({
      message:
        error.message || "An error occurred while fetching the category.",
      status: 500,
    });
  }
};

const createCategory = async (req, res, next) => {
  try {
    const { label, l1_category, l2_category, slug, level, description } =
      req.body;

    if (!label || !slug || !level || !description) {
      return next({
        message:
          "Missing required fields: label, slug, description and level are mandatory.",
        status: 400,
      });
    }

    if (
      (level === CATEGORY_LEVEL.LEVEL2 || level === CATEGORY_LEVEL.LEVEL3) &&
      !l1_category
    ) {
      return next({
        message: "l1_category is required for level 2 and level 3 categories.",
        status: 400,
      });
    }

    if (level === CATEGORY_LEVEL.LEVEL3 && !l2_category) {
      return next({
        message: "l2_category is required for level 3 categories.",
        status: 400,
      });
    }

    let existingCatHierachy;
    if (level === CATEGORY_LEVEL.LEVEL1) {
      existingCatHierachy = await Category.findOne({
        slug,
        level: CATEGORY_LEVEL.LEVEL1,
        status: { $ne: STATUS.DELETED },
      });
    } else if (level === CATEGORY_LEVEL.LEVEL2) {
      existingCatHierachy = await Category.findOne({
        slug,
        level: CATEGORY_LEVEL.LEVEL2,
        l1_category,
        status: { $ne: STATUS.DELETED },
      });
    } else if (level === CATEGORY_LEVEL.LEVEL3) {
      existingCatHierachy = await Category.findOne({
        slug,
        level: CATEGORY_LEVEL.LEVEL3,
        l1_category,
        l2_category,
        status: { $ne: STATUS.DELETED },
      });
    }

    if (existingCatHierachy) {
      return next({
        message: `Category with this slug hierarchy already exists at level ${level}.`,
        status: 400,
      });
    }

    let uuid = uuidv4();
    let existingCategory = await Category.findOne({ uuid });

    while (existingCategory) {
      uuid = uuidv4();
      existingCategory = await Category.findOne({ uuid });
    }

    let imagePath = null;
    if (req.optimizedImagePath) {
      imagePath = req.optimizedImagePath;
    }

    const newCategory = new Category({
      uuid,
      label,
      l1_category: l1_category || null,
      l2_category: l2_category || null,
      slug,
      picture: imagePath,
      level,
      status: STATUS.ACTIVE,
      description,
    });

    const savedCategory = await newCategory.save();
    req.successResponse = {
      message: "Category created successfully!",
      data: savedCategory,
    };

    return next();
  } catch (error) {
    return next({
      message: "Internal Server Error while creating category.",
      status: 500,
    });
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const { _id } = req.params;
    const {
      label,
      l1_category,
      l2_category,
      slug,
      picture,
      level,
      description,
    } = req.body;

    if (!_id) {
      return next({ message: "Category ID is required.", status: 400 });
    }

    if (!label || !slug || !level || !description) {
      return next({
        message:
          "Missing required fields: label, slug, and level are mandatory.",
        status: 400,
      });
    }

    if (
      (level === CATEGORY_LEVEL.LEVEL2 || level === CATEGORY_LEVEL.LEVEL3) &&
      !l1_category
    ) {
      return next({
        message: "l1_category is required for LEVEL2 and LEVEL3 categories.",
        status: 400,
      });
    }

    if (level === CATEGORY_LEVEL.LEVEL3 && !l2_category) {
      return next({
        message: "l2_category is required for LEVEL3 categories.",
        status: 400,
      });
    }

    const category = await Category.findById(_id);
    if (!category) {
      return next({ message: "Category not found.", status: 404 });
    }

    const changedCategory = {
      label,
      l1_category: l1_category || null,
      l2_category: l2_category || null,
      slug,
      level,
      status: STATUS.ACTIVE,
      description,
    };

    // new picture uploads
    if (req.optimizedImagePath) {
      changedCategory["picture"] = req.optimizedImagePath;
      if (category.picture) await unlinkAsync(category.picture);
    }

    // Handle existing picture removal request
    if ((!picture || picture === "null") && !req.optimizedImagePath) {
      changedCategory["picture"] = "";
      if (category.picture) await unlinkAsync(category.picture);
    }

    const updatedCategory = await Category.findByIdAndUpdate(
      _id,
      changedCategory,
      {
        new: true,
      }
    );

    req.successResponse = {
      message: "Category updated successfully!",
      data: updatedCategory,
    };

    return next();
  } catch (error) {
    return next({
      message:
        error.message || "Internal Server Error while updating category.",
      status: 500,
    });
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const { _id } = req.params;
    if (!_id) {
      return next({ message: "Category ID is required.", status: 400 });
    }

    const existingCategory = await Category.findById(_id);
    if (!existingCategory) {
      return next({ message: "Category not found.", status: 404 });
    }

    if (existingCategory.level === CATEGORY_LEVEL.LEVEL1) {
      const childCategories = await Category.find({
        l1_category: _id,
        status: { $ne: STATUS.DELETED },
      });
      if (childCategories.length) {
        return next({
          message:
            "Cannot delete: this category has child categories at level 2 or level 3. Please delete them first.",
          status: 404,
        });
      }
    }

    if (existingCategory.level === CATEGORY_LEVEL.LEVEL2) {
      const childCategories = await Category.find({
        l2_category: _id,
        status: { $ne: STATUS.DELETED },
      });
      if (childCategories.length) {
        return next({
          message:
            "Cannot delete: this category has child level 3 categories. Please delete them first.",
          status: 404,
        });
      }
    }

    if (existingCategory.level === CATEGORY_LEVEL.LEVEL2) {
      const product = await Product.findOne({
        status: { $ne: STATUS.DELETED },
        l2_category: existingCategory._id.toString(),
      });

      if (product) {
        return next({
          message:
            "Cannot delete: This category has associated products in Level 2 categories. Please remove them first.",
          status: 404,
        });
      }
    }

    if (existingCategory.level === CATEGORY_LEVEL.LEVEL3) {
      const product = await Product.findOne({
        status: { $ne: STATUS.DELETED },
        l3_category: existingCategory._id.toString(),
      });

      if (product) {
        return next({
          message:
            "Cannot delete: This category has associated products in Level 3 categories. Please remove them first.",
          status: 404,
        });
      }
    }

    const category = await Category.findByIdAndUpdate(
      _id,
      { status: STATUS.DELETED },
      { new: true }
    );

    if (existingCategory.picture) {
      await unlinkAsync(existingCategory.picture);
    }

    req.successResponse = {
      message: "Category deleted successfully!",
      data: category,
    };
    return next();
  } catch (error) {
    return next({
      message:
        error.message || "Internal Server Error while deleting category.",
      status: 500,
    });
  }
};

const getCategoryTree = async (req, res, next) => {
  try {
    const categories = await Category.find({ status: { $ne: STATUS.DELETED } })
      .select("-__v -updatedAt -createdAt")
      .lean()
      .exec();
    const tree = buildCategoryTree(categories);

    if (tree.error) {
      return next({
        message: "An error occurred while fetching categories tree.",
        status: 500,
      });
    }

    req.successResponse = {
      message: "Categories retrieved successfully.",
      data: tree.data,
    };

    return next();
  } catch (error) {
    return next({
      message: error.message || "An error occurred while fetching categories.",
      status: 500,
    });
  }
};

module.exports = {
  getCategoryById,
  createCategory,
  getCategories,
  updateCategory,
  deleteCategory,
  getCategoryTree,
};
