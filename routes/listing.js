const express = require("express");
const router = express.Router();
const Listing = require("../models/listing");
const wrapAsync = require("../utils/wrapAsync");
const multer  = require('multer');
const { storage } = require("../cloudConfig.js");
const upload = multer({ storage });

const { 
  isLoggedIn, 
  validateListing, 
  isOwner 
} = require("../middleware");

const listingController = require("../controllers/listing");

// ================= INDEX & CREATE =================
router.route("/")
  .get(wrapAsync(listingController.index))
  .post(
    isLoggedIn,
    upload.single("listing[image]"),   // MATCHES FORM NAME
    wrapAsync(listingController.createListing)
  );

// ================= NEW =================
router.get(
  "/new",
  isLoggedIn,
  listingController.renderNewForm
);

// ================= SHOW, UPDATE, DELETE =================
router.route("/:id")
  .get(wrapAsync(listingController.showListing))
  .put(
    isLoggedIn,
    isOwner,
    upload.single("listing[image]"),   // MUST MATCH FORM
    validateListing,
    wrapAsync(listingController.updateListing)
  )
  .delete(
    isLoggedIn,
    isOwner,
    wrapAsync(listingController.destroyListing)
  );

// ================= EDIT =================
router.get(
  "/:id/edit",
  isLoggedIn,
  isOwner,
  wrapAsync(listingController.renderEditForm)
);

module.exports = router;