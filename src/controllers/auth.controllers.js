import { User } from "../models/user.models.js";
import { ApiResponse } from "../utils/api-response.js";
import { ApiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/async-handler.js";
import {formS} from "../models/form.models.js"
// import {MLS} from "../models/form.models.js"


import express from "express";
import axios from "axios";


// import {
//   emailVerificationMailgenContent,
//   forgotPasswordMailgenContent,
//   sendEmail,
// } from "../utils/mail.js";
import jwt from "jsonwebtoken"
import { validationResult } from "express-validator";
const generateAccessAndRefreshTokens = async (userId) => {
  try {
    const user = await User.findById(userId);
    
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();
    
  
    user.refreshToken = refreshToken;
    
  //next
    
    await user.save({ validateBeforeSave: false });
    return { accessToken, refreshToken };
  } catch (error) {
    console.log("REAL ERROR:", error);
  
    throw new ApiError(
      500,
      "Something went wrong while generating access token",
    );
  }
};


const registerUser = asyncHandler(async (req, res) => {
  const { email, username, password } = req.body;

  const existedUser = await User.findOne({
    $or: [{ username }, { email }],
  });

  if (existedUser) {
    throw new ApiError(409, "User with email or username already exists", []);
  }

  const user = await User.create({
    email,
    password,
    username,
    isEmailVerified: false,
  });
//patientHistory
  const { unHashedToken, hashedToken, tokenExpiry } =
    user.generateTemporaryToken();

  user.emailVerificationToken = hashedToken;
  user.emailVerificationExpiry = tokenExpiry;

  await user.save({ validateBeforeSave: false });

  await sendEmail({
    email: user?.email,
    subject: "Please verify your email",
    mailgenContent: emailVerificationMailgenContent(
      user.username,
      `${req.protocol}://${req.get("host")}/api/v1/users/verify-email/${unHashedToken}`,
    ),
  });

  const createdUser = await User.findById(user._id).select(
    "-password -refreshToken -emailVerificationToken -emailVerificationExpiry",
  );

  if (!createdUser) {
    throw new ApiError(500, "Something went wrong while registering a user");
  }

  return res
    .status(201)
    .json(
      new ApiResponse(
        200,
        { user: createdUser },
        "User registered successfully and verification email has been sent on your email",
      ),
    );
});
// ---------------------------------------------

const login = asyncHandler(async (req, res) => {
  const { email, password, username } = req.body;

  if (!email) {
    throw new ApiError(400, " email is required");
  }

  const user = await User.findOne({ email });
  
  

  if (!user) {
    throw new ApiError(400, "User does not exists");
  }

  const isPasswordValid = await user.isPasswordCorrect(password);

  if (!isPasswordValid) {
    throw new ApiError(400, "Invalid credentials");
  }

  const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user._id);

  const loggedInUser = await User.findById(user._id).select(
    "-password -refreshToken -emailVerificationToken -emailVerificationExpiry",
  );

  const options = {
    httpOnly: true,
    secure: true,
  };

  return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
      new ApiResponse(
        200,
        {
          user: loggedInUser,
          accessToken,
          refreshToken,
        },
        "User logged in successfully",
      ),
    );
});

//---------------------------------------------------

const logoutUser = asyncHandler(async(req,res)=>{
  await User.findByIdAndUpdate(
    req.user._id,
    {
      $set:{
        refreshToken:""
      }
    },
    {
      new: true,
    },
  );
  const options = {
    httpOnly:true,
    secure: true
  }
  return res
  .status(200)
  .clearCookie("accessToken", options)
  .clearCookie("refreshToken", options)
  .json(
    new ApiResponse(200,{},"User logged out"));
});
//---------------------------------------------------

const getCurrentUser = asyncHandler(async(req,res)=> {
  return res
  .status(200)
  .json(
    new ApiResponse(
      200,
      req.user,
      "Current user fetched successfully"
    )
  )
})
//---------------------------------------------------

const verifyEmail = asyncHandler(async(req,res)=> {
  const {emailVerificationToken} = req.params

  if(!emailVerificationToken){
    throw new ApiError(400,"email verification token is missing")
  }

  let hashedToken = crypto
  .createHash("sha256")
  .update(emailVerificationToken)
  .digest("hex")

  const user = await User.findOne({
    emailVerificationToken : hashedToken,
    emailVerificationExpiry:{$gt: Date.now()}
})
if(!user){
  throw new ApiError(400,"token is invalid or expired")
}

user.emailVerificationToken= undefined;
user.emailVerificationExpiry= undefined;



  user.isEmailVerified= true
  await user.save({validateBeforeSave: false})
  return res
  .statue(200)
  .json(
    new ApiResponse(
      200,{
      isEmailVerified:true
      },
      "Email is verified"
    )
  )
})
//---------------------------------------------------

const resendEmailVerification = asyncHandler(async(req,res)=> {
  const user = await User.findById(req.user?._id);

  if(!user){
    throw new ApiError(
      404,
      "user does not exist")

  }
  if(user.isEmailVerified){
    throw new ApiError(409,"Email is already verified")
  }

  const { unHashedToken, hashedToken, tokenExpiry } =
    user.generateTemporaryToken();

  user.emailVerificationToken = hashedToken;
  user.emailVerificationExpiry = tokenExpiry;

  await user.save({ validateBeforeSave: false });

  await sendEmail({
    email: user?.email,
    subject: "Please verify your email",
    mailgenContent: emailVerificationMailgenContent(
      user.username,
      `${req.protocol}://${req.get("host")}/api/v1/users/verify-email/${unHashedToken}`,
    ),
  });
  return res.status(200)
  .json(
    new ApiResponse(
      200,
      {},
      "mail has been sent to your mail id"
    )
  )

})
//---------------------------------------------------

const refreshAccessToken = asyncHandler(async(req,res)=> {
  const incommingRefreshToken = req.cookies.refreshToken || req.body.refreshToken

  if(!incommingRefreshToken){
    throw new ApiError(
      401,
      "unauthorized access"
    )
  }

  try {
    const decodedToken = jwt.verify(incommingRefreshToken, process.env.REFRESH_TOKEN_SECRET)

    const user = await User.findById(decodedToken?._id)

    if(!user){
    throw new ApiError(
      401,
      "invalid refresh token"
    )
  }

  if(incommingRefreshToken !== user?.refreshToken){
    throw new ApiError(
      401,
      "refresh token is expired"
    )
  }

  const options = {
    httpOnly:true,
    secure: true
  }

  const {accessToken, refreshToken : newRefreshToken} = await generateAccessAndRefreshTokens(user._id)

  user.refreshToken = newRefreshToken;
  await user.save()

  return res.status(200)
  .cookie("accessToken", accessToken, options)
  .cookie("refreshToken", newRefreshToken, options)
  .json(
    new ApiResponse(
      200,
      {accessToken, refreshToken: newRefreshToken},
      "Acess token refresh"
    )
  )


  } catch (error) {
     throw new ApiError(
      401,
      "Invalid Refresh Token"
    )
  }
})
//---------------------------------------------------
// 
const forgotPasswordRequest = asyncHandler(async(req,res)=> {
  const {email} =  req.body
  const user = await User.findOne({email})

  if(!user){
    throw new ApiError(404, "user does not exists", [])
  }

  const {unHashedToken, hashedToken, tokenExpiry} = user.generateTemporaryToken();

  user.forgotPasswordToken = hashedToken
  user.forgotPasswordExpiry = tokenExpiry

  await user.save({validateBeforeSave: save})

  await sendEmail({
    email: user?.email,
    subject: "Password reset request",
    mailgenContent: forgotPasswordMailgenContent(
      user.username,
      `${process.env.FORGOT_PASSWORD_REDIRECT_URL}/${unHashedToken}`,
    ),
  });

  return res
  .statue(200)
  .json(
    200,
    {},
    "Password reset mail has been sent om your email id"
  )

})
//---------------------------------------------------

const resetForgotPassword = asyncHandler(async(req,res)=> {
  const {resetToken} = req.params
  const {newPassword} = req.body

  let hashedToken = crypto
  .createHash("sha256")
  .update(resetToken)
  .digest("Hex")

  const user = await User.findOne({
    forgotPasswordToken: hashedToken,
    forgotPasswordExpiry: {$gt: Date.now()}
  })

  if(!user){
    throw new ApiError(489, "Token is invalid or expired")
  }

  user.forgotPasswordExpiry = undefined
  user.forgotPasswordToken = undefined

  user.password = newPassword

  await user.save({validateBeforeSave: false})

  return res.status(200)
  .json(
    new ApiResponse(
      200,
      {},
      "password reset successfully"
    )
  )

})
//---------------------------------------------------

const changeCurrentPassword = asyncHandler(async(req,res)=> {
  const{oldPassword, newPassword} = req.body

  const user = await user.findById(req.user?._id)

  const isPasswordValid = await user.isPasswordCorrect(oldPassword)

  if(!isPasswordValid){
    throw new ApiError(400,"invalid password")
  }

  user.password = newPassword
  await user.save({validateBeforeSave: false})

  return res.status(200)
  .json(
    new ApiResponse(
      200,
      {},
      "Passowrd changed succcessfully"
    )
  )
})
// -------------------------------------------------------------
// const fontendForm = asyncHandler(async(req,res)=>{
//     const {catogary,name,image} = req.body;
//     if (!catogary) {
//     throw new ApiError(400, "catogary is required");
//   }
//   if (!name) {
//     throw new ApiError(400, "name is required");
//   }
//   if (!image) {
//     throw new ApiError(400, "image is required");
//   }


//   const form = await formS.create({
//     patientHistory:{
//         catogary,
//         image,
//         name
//     },
//     status: "processing"
//   });

//     await form.save({ validateBeforeSave: false });
//     sendData()
//     return res
//   .status(200)
//   .json(
//     new ApiResponse(
//       200,
//       form,
//       mlForm,
//       "Current user fetched successfully"
//     )
//   )
// })
// ************************************************************
// const fontendForm = asyncHandler(async (req, res) => {
//   const { catogary, name, image } = req.body;

//   if (!catogary) throw new ApiError(400, "catogary is required");
//   if (!name) throw new ApiError(400, "name is required");
//   if (!image) throw new ApiError(400, "image is required");

//   const form = await formS.create({
//     patientHistory: {
//       catogary,
//       image,
//       name,
//     },
//     status: "processing",
//   });

//   // 🔥 Send data to ML WITH formId
//   sendData({
//     formId: form._id,
//     catogary,
//     name,
//     image,
//   });

//   return res.status(200).json(
//     new ApiResponse(200, form, "Form submitted successfully")
//   );
// });


// // -------------------------------------------------------------

// const mlForm = asyncHandler(async(req,res)=>{
// const {RBC,WBC,Platelets,Total,State,Diagnosis,annotated_image_base64} = req.body;
    
// //   const mlform = await MLS.create({
// //     mlmodel:{
// //     RBC,
// //     WBC,
// //     Platelets,
// //     Total,
// //     State,
// //     Diagnosis,
// //     annotated_image_base64}

// //     }
// //   );
//     await getMLResult()
//     // await mlform.save({ validateBeforeSave: false });

//     const mlResult = await sendData(); 
//     return res
//   .status(200)
//   .json(
//     new ApiResponse(
//       200,
//       mlform,
//       "ml data fetched"
//     )
//   )
// })

// // const mlForm = asyncHandler(async (req, res) => {//output of ml
// //   const {
// //     formId,
// //     RBC,
// //     WBC,
// //     Platelets,
// //     Total,
// //     State,
// //     Diagnosis,
// //     annotated_image_base64,
// //   } = req.body;

// //   // ✅ Safety check
// //   if (!mongoose.Types.ObjectId.isValid(formId)) {
// //     throw new ApiError(400, "Invalid formId");
// //   }

// //   const updated = await formS.findByIdAndUpdate(
// //     formId,
// //     {
// //       mlResult: {
// //         RBC,
// //         WBC,
// //         Platelets,
// //         Total,
// //         State,
// //         Diagnosis,
// //         annotated_image_base64,
// //       },
// //       status: "completed",
// //     },
// //     { new: true }
// //   );

// //   if (!updated) {
// //     throw new ApiError(404, "Form not found");
// //   }

// //   return res.status(200).json({
// //     success: true,
// //     data: updated,
// //   });
// // });
// //-----------------------------------------------------

// // const sendData = async () => {
// //   try {
// //     const response = await axios.post("http://127.0.0.1:5000/upload", {
// //       catogary: fontendForm().catogary,
// //       image: fontendForm().image,
// //       name: fontendForm().name
// //     });

// //     console.log("Response:", response.data);
// //   } catch (error) {
// //     console.error("Error:", error.message);
// //   }
// // };
// const sendData = async ({ catogary, name, image }) => {
//   try {
//     const response = await axios.post("http://127.0.0.1:5000/upload", {

//       catogary,
//       name,
//       image,
//     });

//     console.log("ML Response:", response.data);
//   } catch (error) {
//     console.error("Error sending to ML:", error.message);
//   }
// };
// // ----------------------------------------------------------

// // ----------------------------------------------------------

// // controller.js
// const getMLResult = asyncHandler(async (req, res) => {
// const userId =  await MLS.findById
//   const loggedInUser = await User.findById(userId)
//   try {
//     const data = {
//       RBC: mlForm().RBC,
//       WBC: mlForm().WBC,
//       Platelets: mlForm().Platelets,
//       Total: mlForm().Total,
//       State: mlForm().State,
//       Diagnosis: mlForm().Diagnosis,
//       annotated_image_base64: mlForm().annotated_image_base64
//     };
    
//     res.status(200).json({
//       success: true,
//       loggedInUser
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: error.message
//     });
//   }
// };
// ***********************************************************

const fontendForm = asyncHandler(async (req, res) => {
  const { catogary, name, image } = req.body;

  if (!catogary) throw new ApiError(400, "catogary is required");
  if (!name) throw new ApiError(400, "name is required");
  if (!image) throw new ApiError(400, "image is required");

  const form = await formS.create({
    patientHistory: {
      catogary,
      image,
      name,
    },
    status: "processing",
  });

  // ✅ Send to ML
  await sendData({
    formId: form._id,
    catogary,
    name,
    image,
  });

  return res.status(200).json(
    new ApiResponse(200, form, "Form submitted successfully")
  );
});
const sendData = async ({ formId, catogary, name, image }) => {
  try {
    const response = await axios.post("http://127.0.0.1:5000/upload", {
      formId,
      catogary,
      name,
      image,
    });

    console.log("ML Response:", response.data);
  } catch (error) {
    console.error("Error sending to ML:", error.message);
  }
};
const mlForm = asyncHandler(async (req, res) => {
  const {
    formId,
    RBC,
    WBC,
    Platelets,
    Total,
    State,
    Diagnosis,
    annotated_image_base64,
  } = req.body;

  if (!mongoose.Types.ObjectId.isValid(formId)) {
    throw new ApiError(400, "Invalid formId");
  }

  const updated = await formS.findByIdAndUpdate(
    formId,
    {
      mlResult: {
        RBC,
        WBC,
        Platelets,
        Total,
        State,
        Diagnosis,
        annotated_image_base64,
      },
      status: "completed",
    },
    { new: true }
  );

  if (!updated) {
    throw new ApiError(404, "Form not found");
  }

  return res.status(200).json(
    new ApiResponse(200, updated, "ML data saved successfully")
  );
});
// -----------------------------------------------
// const getMLResult = asyncHandler(async (req, res) => {
//   const { id } = req.params;

//   const form = await formS.findById(id);

//   if (!form) {
//     throw new ApiError(404, "Form not found");
//   }

//   return res.status(200).json({
//     success: true,
//     data: form,
//   });
// });
const getMLResult = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const form = await formS.findById(id);

  if (!form) {
    throw new ApiError(404, "Form not found");
  }

  return res.status(200).json({
    success: true,
    status: form.status,       // 👈 important for frontend
    mlResult: form.mlResult,   // 👈 actual ML data
  });
});
// -----------------------------------------------
export{registerUser, 
  login, 
  logoutUser,
  getCurrentUser,
  verifyEmail, 
  resendEmailVerification,
  refreshAccessToken,
  forgotPasswordRequest,
  resetForgotPassword,
  changeCurrentPassword,
  fontendForm,
  mlForm,
 getMLResult

}; 

// mlResult