const Joi = require("joi");
const Listing = require("./models/listing");
const Review = require("./models/review");
const ExpressError = require("./utils/ExpressError");

// ===============================
// 🔹 LISTING JOI SCHEMA
// ===============================
const listingSchema = Joi.object({
    listing: Joi.object({
        title: Joi.string().required(),
        description: Joi.string().required(),
        price: Joi.number().required().min(0),
        location: Joi.string().required(),
        country: Joi.string().required(),
        image: Joi.string().allow("")
    }).required()
});

// ===============================
// 🔹 REVIEW JOI SCHEMA
// ===============================
const reviewSchema = Joi.object({
    review: Joi.object({
        rating: Joi.number().required().min(1).max(5),
        comment: Joi.string().required(),
        name: Joi.string().allow("")   // optional
    }).required()
});

// ==============================
// 1️⃣ Check if user is logged in
// ==============================
module.exports.isLoggedIn = (req, res, next) => {
    if (!req.isAuthenticated()) {
        req.session.redirectUrl = req.originalUrl;
        req.flash("error", "You must be logged in!");
        return res.redirect("/login");
    }
    next();
};

// ==================================
// 2️⃣ Save redirect URL after login
// ==================================
module.exports.saveRedirectUrl = (req, res, next) => {
    if (req.session.redirectUrl) {
        res.locals.redirectUrl = req.session.redirectUrl;
        delete req.session.redirectUrl;
    }
    next();
};

// ==================================
// 3️⃣ Validate Listing Data
// ==================================
module.exports.validateListing = (req, res, next) => {
    const { error } = listingSchema.validate(req.body);
    if (error) {
        const errMsg = error.details.map(el => el.message).join(",");
        throw new ExpressError(errMsg, 400);
    }
    next();
};

// ==================================
// 4️⃣ Validate Review Data (Corrected)
// ==================================
module.exports.validateReview = (req, res, next) => {

    console.log("Review Body:", req.body); // 🔹 Debugging

    // Check if review object exists
    if (!req.body.review) {
        throw new ExpressError("Invalid Review Data", 400);
    }

    // Convert rating to number
    if (req.body.review.rating) {
        req.body.review.rating = Number(req.body.review.rating);
    }

    // Validate using Joi schema
    const { error } = reviewSchema.validate(req.body);

    if (error) {
        const errMsg = error.details.map(el => el.message).join(",");
        throw new ExpressError(errMsg, 400);
    }

    next();
};

// ==================================
// 5️⃣ Check Owner Middleware
// ==================================
module.exports.isOwner = async (req, res, next) => {
    let { id } = req.params;
    let listing = await Listing.findById(id);

    if (!listing) {
        req.flash("error", "Listing not found!");
        return res.redirect("/listings");
    }

    if (!req.user || !listing.owner.equals(req.user._id)) {
        req.flash("error", "You are not the owner of this listing!");
        return res.redirect(`/listings/${id}`);
    }

    next();
};

// ==================================
// 6️⃣ Check Review Author Middleware
// ==================================
module.exports.isReviewAuthor = async (req, res, next) => {
    let { id, reviewId } = req.params;
    const review = await Review.findById(reviewId);

    if (!review) {
        req.flash("error", "Review not found!");
        return res.redirect(`/listings/${id}`);
    }

    if (!req.user || !review.author.equals(req.user._id)) {
        req.flash("error", "You are not the author of this review!");
        return res.redirect(`/listings/${id}`);
    }

    next();
};