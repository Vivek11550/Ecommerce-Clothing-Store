const { STATUS } = require("../../lib/constants");
const Cart = require("../../models/Cart");

const addProductToCart = async (req, res, next) => {
  try {
    const userId = req.userData._id;
    const { productId, size, color, quantity = 1 } = req.body;

    if (!userId || !productId || !size || !color) {
      return next({
        error: 400,
        message: "Product Id, size and color are required.",
      });
    }

    const existingItem = await Cart.findOne({
      userId,
      productId,
      size,
      "color.label": color.label,
      "color.value": color.value,
    });

    if (existingItem) {
      return next({
        error: 400,
        message: "Item with this variant already in cart.",
      });
    }

    const newCartItem = new Cart({
      userId,
      productId,
      size,
      color,
      quantity,
    });

    const savedItem = await newCartItem.save();

    req.successResponse = {
      message: "Product added to cart successfully!",
      data: savedItem,
    };

    return next();
  } catch (error) {
    return next({
      message:
        error.message || "An error occurred while adding product to cart.",
      status: 500,
    });
  }
};

const getCartProducts = async (req, res, next) => {
  try {
    const userId = req.userData._id;

    if (!userId) {
      return next({
        error: 400,
        message: "User Id are required.",
      });
    }

    const cartItems = await Cart.find({
      userId,
    }).populate("productId");

    const activeCartItems = cartItems
      .filter((item) => item.productId?.status === STATUS.ACTIVE)
      .map((item) => ({
        ...item.toObject(),
        productId: item.productId._id,
      }));

    const deletedProductIds = cartItems
      .filter((item) => item.productId.status === STATUS.DELETED)
      .map((item) => item._id);

    if (deletedProductIds.length > 0) {
      await Cart.deleteMany({ _id: { $in: deletedProductIds } });
    }

    req.successResponse = {
      message: "Products fetched from cart successfully!",
      data: activeCartItems,
    };

    return next();
  } catch (error) {
    return next({
      message:
        error.message || "An error occurred while fetching product from cart.",
      staus: 500,
    });
  }
};

const removeFromCart = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const userId = req.userData._id;
    if (!itemId || !userId) {
      return next({ message: "Cart item ID is required.", status: 400 });
    }

    const deleteItem = await Cart.findOneAndDelete({ _id: itemId, userId });

    if (!deleteItem) {
      return next({
        message: "No cart item found with the provided cart ID.",
        status: 400,
      });
    }

    req.successResponse = {
      message: "Item removed from cart successfully!",
      data: deleteItem,
    };
    return next();
  } catch (error) {
    return next({
      message:
        error.message || "Internal Server Error while removing item from cart.",
      status: 500,
    });
  }
};

module.exports = {
  addProductToCart,
  getCartProducts,
  removeFromCart,
};
