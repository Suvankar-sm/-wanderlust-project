const express = require("express");
const router = express.Router({ mergeParams: true });

const Listing = require("../models/listing");
const Review = require("../models/review");
const wrapAsync = require("../utils/wrapAsync");

const { isLoggedIn, validateReview, isReviewAuthor } = require("../middleware");
const { createReview } = require("../controllers/reviews");

const reviewController= require("../controllers/reviews");
// ================= CREATE REVIEW =================
router.post(
  "/",
  isLoggedIn,
  validateReview,
  wrapAsync(reviewController.createReview)
);


// ================= DELETE REVIEW =================
router.delete(
  "/:reviewId",
  isLoggedIn,
  isReviewAuthor,   // ✅ Only author can delete
  wrapAsync(reviewController.destroyReview)
);

module.exports = router;