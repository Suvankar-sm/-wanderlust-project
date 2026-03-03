const mongoose = require("mongoose");
const Schema = mongoose.Schema;   // ✅ VERY IMPORTANT

const reviewSchema = new Schema({
  name: {
    type: String,
    default: "Anonymous"
  },

  rating: {
    type: Number,
    min: 1,
    max: 5,
    required: true
  },

  comment: {
    type: String,
    required: true
  },

  // ✅ AUTHOR FIELD FIXED
  author: {
    type: Schema.Types.ObjectId,
    ref: "User",
  }
});

module.exports = mongoose.model("Review", reviewSchema);