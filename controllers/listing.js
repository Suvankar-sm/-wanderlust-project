const Listing = require("../models/listing");


// ================= INDEX =================
module.exports.index = async (req, res) => {
    const listings = await Listing.find({});
    res.render("listings/index", { listings });   // ✅ CORRECT
};


// ================= NEW =================
module.exports.renderNewForm = (req, res) => {
  res.render("listings/new.ejs");
};


// ================= SHOW =================
module.exports.showListing = async (req, res) => {
  const { id } = req.params;

  const listing = await Listing.findById(id)
    .populate("reviews")
    .populate("owner");

  if (!listing) {
    req.flash("error", "Listing you requested does not exist!");
    return res.redirect("/listings");
  }

  res.render("listings/show.ejs", { listing });
};


// ================= CREATE =================
module.exports.createListing = async (req, res) => {

  // 🔥 SAFETY CHECK (very important)
  if (!req.file) {
    req.flash("error", "Please upload an image!");
    return res.redirect("/listings/new");
  }

  let url = req.file.path;
  let filename = req.file.filename;

  const newListing = new Listing(req.body.listing);
  newListing.owner = req.user._id;
  newListing.image = { url, filename };

  await newListing.save();

  console.log("Saved Listing:", newListing); // for debugging

  req.flash("success", "New Listing Created!");
  res.redirect("/listings");
};


// ================= EDIT =================
module.exports.renderEditForm = async (req, res) => {
  const { id } = req.params;

  const listing = await Listing.findById(id);

  if (!listing) {
    req.flash("error", "Listing you requested does not exist!");
    return res.redirect("/listings");
  }

  let originalImageUrl = listing.image.url;
  originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_200");

  res.render("listings/edit.ejs", { listing, originalImageUrl });
};


// ================= UPDATE =================
module.exports.updateListing = async (req, res) => {
  const { id } = req.params;

  if (req.body.listing.image?.url === "") {
    delete req.body.listing.image;
  }

  let listing = await Listing.findByIdAndUpdate(
    id,
    { ...req.body.listing },
    { runValidators: true, new: true }
  );

  if (typeof req.file !== "undefined") {
    let url = req.file.path;
    let filename = req.file.filename;
    listing.image = { url, filename };
    await listing.save();
  }

  req.flash("success", "Listing Updated!");
  res.redirect(`/listings/${id}`);
};


// ================= DELETE =================
module.exports.destroyListing = async (req, res) => {
  const { id } = req.params;

  await Listing.findByIdAndDelete(id);

  req.flash("success", "Listing Deleted!");
  res.redirect("/listings");
};