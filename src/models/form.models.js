import mongoose, { Schema } from "mongoose";
import brcypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";


// const formSchema = new Schema(
//   {
    
//     patientHistory:{
//          type: 
//          {
//             catogary: {
//             type: String,
//             trim: true
//             },
//             image: {
//             type: String, // URL or file path
//             },
//         image_description: {
//             type: String,
//             trim: true
//             },
//             ml_suggestion: {
//             type: String,
//             trim: true
//             },
//             user_id: {
//             type: String,
//             trim: true
//             },
//             name: {
//             type: String,
//             trim: true
//             },
//         },
//     },
//     // emailVerificationToken: {
//     //   type: String,
//     // },
//     // emailVerificationExpiry: {
//     //   type: Date,
//     // },
//  }, {timestamps: true});

//  const MLSchema = new Schema(
//   {
    
//     mlmodel:{
//         RBC:{
//             type: String,
//         },
//         WBC:{
//             type: String, 
//         },
//         Platelets:{
//             type: String, 
//         },
//         Total:{
//             type: String, 
//         },
//         State:{
//             type: String, 
//         },
//         Diagnosis:{
//             type: String, 
//         },
//         annotated_image_base64:{
//             type: String,
//         },
//     //      type: 
//     //      {
//     //         catogary: {
//     //         type: String,
//     //         trim: true
//     //         },
//     //         image: {
//     //         type: String, // URL or file path
//     //         },
//     //     image_description: {
//     //         type: String,
//     //         trim: true
//     //         },
//     //         ml_suggestion: {
//     //         type: String,
//     //         trim: true
//     //         },
//     //         user_id: {
//     //         type: String,
//     //         trim: true
//     //         },
//     //         name: {
//     //         type: String,
//     //         trim: true
//     //         },
//     //     },
//     // },
//     // // emailVerificationToken: {
//     // //   type: String,
//     // // },
//     // // emailVerificationExpiry: {
//     // //   type: Date,
//     // // },
//  },}, {timestamps: true});

//  export const formS = mongoose.model("formS", formSchema);
//  export const MLS = mongoose.model("MLS", MLSchema);

const formSchema = new Schema(
{
  patientHistory: {
    catogary: { type: String, trim: true },
    image: { type: String },
    image_description: { type: String, trim: true },
    ml_suggestion: { type: String, trim: true },
    user_id: { type: String, trim: true },
    name: { type: String, trim: true },
  },

  // ✅ ADD THIS
  mlResult: {
    RBC: String,
    WBC: String,
    Platelets: String,
    Total: String,
    State: String,
    Diagnosis: String,
    annotated_image_base64: String,
  },

  // ✅ ADD THIS
  status: {
    type: String,
    enum: ["processing", "completed"],
    default: "processing",
  }

}, { timestamps: true });

export const formS = mongoose.model("formS", formSchema);