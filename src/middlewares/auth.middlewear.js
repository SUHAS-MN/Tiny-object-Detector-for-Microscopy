import { User } from "../models/user.models.js";
// import { ProjectMember } from "../models/projectmember.models.js";
import { asyncHandler } from "../utils/async-handler.js";
import { ApiError } from "../utils/api-error.js";
import jwt from"jsonwebtoken";
import mongoose from "mongoose";
// import { use } from "react"; 


export const verifiedJWT =  asyncHandler(async(req,res,next)=>{
   const token =  req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ","")


   if(!token){
    throw new ApiError(401,"unauthorized token")
   }

   try {
        const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET)
        const user = await User.findById(decodedToken?._id).select(
    "-password -refreshToken -emailVerificationToken -emailVerificationExpiry",
  );
   
  if(!user){
    throw new ApiError(401,"Invalid access token")
   }
   req.user = user
   next()
   } catch (error) {
        throw new ApiError(401,"Invalid access token")
   }
})

// export const validateProjectPermission  = (roles = []) => {
//      asyncHandler(async(req,res,next)=> {
//           const {projectId} = req.params

//           if(!projectId){
//                throw new ApiError(200, "project id is missing")
//           }

//           const project = await ProjectMember.findOne({
//                project: new mongoose.Types.ObjectId(projectId),
//                user: new mongoose.Types.ObjectId(req.user._id)
//           })

//           if(!project){
//                throw new ApiError(200, "project not found");
//           }

//           const givenRole = project?.role

//           req.user.role = givenRole

//           if(!roles.includes(givenRole)){
//                throw new ApiError(403,"you do not have permission to perform this aciton")
//           }

//           next()
//      })
// }