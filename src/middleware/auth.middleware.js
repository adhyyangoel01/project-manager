import { User } from "../models/user.model.js";
import { APIerror } from "../utils/api-error.js";
import { APIresponse } from "../utils/api-response.js";
import { asyncHandeler } from "../utils/async-handeler.js";
import jwt from "jsonwebtoken";

export const verifyJWT = asyncHandeler(async (req, res, next) => {
  const token =
    req.cookies?.accessToken ||
    req.header("Authorization")?.replace("Bearer ", "");

  if (!token) {
    throw new APIerror(401, "Unauthorized request");
  }

  try {
    const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    const user = await User.findById(decodedToken?._id).select(
      "-password -refreshToken -emailVerificationToken -emailVerificationExpiry",
    );

    if (!token) {
      throw new APIerror(401, "Invalid access token");
    }
    req.user = user;
    next();
  } catch (error) {
    throw new APIerror(401, "Invalid access token");
  }
});
