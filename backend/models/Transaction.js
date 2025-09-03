const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const Transaction = new Schema(
  {
    tnxId: {
      // bill Id
      type: String,
      require: true,
      unique: true,
    },
    paymentId: {
      type: String,
      required: true,
      unique: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      required: true,
    },
    method: {
      type: String,
      required: true,
    },
    metadata: {
      orderId: {
        type: String,
      },
      description: {
        type: String,
      },
      reason: {
        // when tnx get failed
        type: String,
      },
    },
    refunds: [
      {
        refundId: {
          type: String,
          required: true,
        },
        amount: {
          type: String,
          required: true,
        },
        date: String,
        status: String,
        speedProcessed: String,
      },
    ],
  },
  {
    collection: "Transaction",
    timestamps: true,
  }
);

module.exports = mongoose.model("Transaction", Transaction);
