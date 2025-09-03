const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const Gallery = new Schema(
    {
        pictures: {
            type: String,
            required: true,
        },
    },
    {
        collection: "Gallery",
        timestamps: true,
      }
);

module.exports = mongoose.model("Gallery", Gallery);