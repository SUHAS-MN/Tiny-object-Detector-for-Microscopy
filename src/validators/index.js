import {body} from "express-validator";
import {AvailableUserRole} from "../utils/constants.js"


const userRegisterValidator = ()=>{
    return[
        body("email")
        .trim()
        .notEmpty()
        .withMessage("Email is required")
        .isEmail()
        .withMessage("email is invalid"),
        body("username")
        .trim()
        .notEmpty()
        .withMessage("username is required")
        .isLowercase()
        .withMessage("must be in lower case")
        .isLength({min:3})
        .withMessage("username must be at lease 3 characters long"),
        body("password")
        .trim()
        .notEmpty()
        .withMessage("password is required"),
        body("fullName")
        .optional()
        .trim(),
    ]
};

const userLoginVlidator = () =>{
    return [
        body("email")
        .optional()
        .isEmail()
        .withMessage("Email is invalid"),
        body("password")
        .notEmpty()
        .withMessage("password is required")
    ];
};

const userChangeCurrentPasswordValidator = () =>{
    return [
        body("oldPassword").notEmpty()
        .withMessage("Old Password is required"),
        body("newPassword")
        .notEmpty()
        .withMessage("new Password is required"),
    ];
};

const userForgotPasswordValidator = () => {
    return [
        body("email")
        .notEmpty()
        .withMessage("Email is required")
        .isEmail()
        .withMessage("Email is invalid")
    ]
};

const userResetForgotPasswordValidator = ()=> {
    return [
        body("newPassword")
        .notEmpty().withMessage("Password is required")

    ]
};


// const formInputValidator = ()=>{
//     return[
//         body("catogary")
//         .notEmpty()
//         .withMessage("catogary is required"),
//         body("name")
//         .notEmpty()
//         .withMessage("name is required")
//         .trim()
//         .isLength({min:3})
//         .withMessage("username must be at lease 3 characters long"),
//         body("image")
//         .notEmpty()
//         .withMessage("Image cant be empty")
//     ]
// }
// const createProjectValidator = ()=> {
//     return [
//         body("name")
//         .notEmpty()
//         .withMessage("Name is requird"),
//         body("description").optional()

//     ]
// };

// const addMembertoProjectValidator = () =>{
//     return [
//         body("email")
//         .trim()
//         .notEmpty()
//         .withMessage("email is required")
//         .isEmail()
//         .withMessage("Email is invalid"),
//         body("role")
//         .notEmpty()
//         .withMessage("Role is required")
//         .isIn(AvailableUserRole)
//         .withMessage("Role is required")

//     ]
// }

export{userRegisterValidator,
    userLoginVlidator,
    userChangeCurrentPasswordValidator,
    userForgotPasswordValidator,
    userResetForgotPasswordValidator,
    
    // createProjectValidator,
    // addMembertoProjectValidator
}