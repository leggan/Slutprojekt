import express from "express";
import { logoutUser, showLoginPage, registerUser, showRegisterPage } from "../controllers/authController.js";
import passport from "passport";

const router = express.Router();

// inloggning registrering osv
router.get('/login', showLoginPage)
router.post('/login', passport.authenticate("local", {
    successRedirect: "/",
    failureRedirect: "/login?error=Fel+email+eller+lösenord"
}))
router.post('/logout', logoutUser)
router.get('/logout', logoutUser)
router.get('/register', showRegisterPage)
router.post('/register', registerUser)

export default router;
