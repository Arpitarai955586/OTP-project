const router = require("express").Router();
const auth = require("../controller/userController");

router.post("/register", auth.register);
router.post("/verify-otp", auth.verifyOTP);
router.post("/login", auth.login);
router.post("/resend-otp", auth.resendOTP);

module.exports = router;