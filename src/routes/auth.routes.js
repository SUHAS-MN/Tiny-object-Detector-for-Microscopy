import { Router } from "express";
import { changeCurrentPassword, forgotPasswordRequest, getCurrentUser, login, logoutUser, refreshAccessToken, registerUser, resendEmailVerification, resetForgotPassword, verifyEmail,fontendForm,mlForm,getMLResult } from "../controllers/auth.controllers.js"
import { validate } from "../middlewares/validator.middlewear.js";
import {userRegisterValidator,userLoginVlidator, userForgotPasswordValidator, userResetForgotPasswordValidator, userChangeCurrentPasswordValidator} from "../validators/index.js"
import {verifiedJWT} from "../middlewares/auth.middlewear.js"



const router = Router()


//unsecured routes
// router.route("/register").post(userRegisterValidator(), validate, registerUser);
// router.route("/login").post(userLoginVlidator(), validate, login)
// router.route("/verify-email/:verificationToken").get(verifyEmail)
// router.route("/refresh-token").post(refreshAccessToken)
// router.route("/forgot-password").post( userForgotPasswordValidator(),validate, forgotPasswordRequest)
// router.route("/form").post(fontendForm);
// router.get("/form/:id", getMLResult);
// router.route("/mlForm").get(mlForm);
// router.get("/result", getMLResult);

// router.route("/reset-password/:resetToken").post( userResetForgotPasswordValidator
//     (),validate,resetForgotPassword)

// //secure routes
// router.route("/logout").post(verifiedJWT, logoutUser)
// router.route("/current-user").post(verifiedJWT, getCurrentUser)
// router.route("/change-password").post(verifiedJWT, userChangeCurrentPasswordValidator(),validate, changeCurrentPassword);
// router.route("/resend-email-verification").post(verifiedJWT, resendEmailVerification);

// 🔐 AUTH ROUTES
router.route("/register").post(userRegisterValidator(), validate, registerUser);
router.route("/login").post(userLoginVlidator(), validate, login);
router.route("/verify-email/:verificationToken").get(verifyEmail);
router.route("/refresh-token").post(refreshAccessToken);
router.route("/forgot-password").post(userForgotPasswordValidator(), validate, forgotPasswordRequest);
router.route("/reset-password/:resetToken").post(userResetForgotPasswordValidator(), validate, resetForgotPassword);

// 👤 USER (SECURE)
router.route("/logout").post(verifiedJWT, logoutUser);
router.route("/current-user").post(verifiedJWT, getCurrentUser);
router.route("/change-password").post(verifiedJWT, userChangeCurrentPasswordValidator(), validate, changeCurrentPassword);
router.route("/resend-email-verification").post(verifiedJWT, resendEmailVerification);

// 🧠 ML FLOW ROUTES

// 1️⃣ Frontend submits form
router.route("/form").post(fontendForm);

// 2️⃣ ML sends result back (VERY IMPORTANT → POST)
router.route("/ml-callback").post(mlForm);

// 3️⃣ Frontend fetches result
router.route("/form/:id").get(getMLResult);

export default router;