const express = require("express");
const router = express.Router();
const passport = require("passport");
const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync.js");
const { saveRedirectUrl } = require("../middleware.js");

const userController = require("../controllers/users.js");


// ================= SIGNUP =================
router.route("/signup")

    // GET Signup Form
    .get(userController.renderSignupForm)

    // POST Signup
    .post(wrapAsync(userController.signup));


// ================= LOGIN =================
router.route("/login")

    // GET Login Form
    .get(userController.renderLoginForm)

    // POST Login
    .post(
        saveRedirectUrl,
        passport.authenticate("local", {
            failureRedirect: "/login",
            failureFlash: true,
        }),
        userController.login
    );


// ================= LOGOUT =================
router.route("/logout")
    .get(userController.logout);


module.exports = router;