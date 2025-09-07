import { User } from "../models/user.model.js";
import APIresponse from "../utils/api-response.js";
import { asyncHandeler } from "../utils/async-handeler.js";
import { APIerror } from "../utils/api-error.js";
import { emailVerificationMailgenContent, sendEmail } from "../utils/mail.js";
import jwt from "jsonwebtoken";

const generateAccessAndRefreshTokens = async (Userid) => {
  try {
    const User = await User.findById(Userid);
    const accessToken = User.generateAccessToken();
    const refreshToken = User.generateRefreshToken();
    User.refreshToken = refreshToken;
    await User.save({ ValidateBeforeSave: false });
    return { accessToken, refreshToken };
  } catch (error) {
    throw new APIerror(500, "something went wrong while generating tokens");
  }
};

const registerUser = asyncHandeler(async (req, res) => {
  const { email, username, password, role } = req.body;

  const existingUser = await User.findOne({
    $or: [{ email }, { username }],
  });

  if (existingUser) {
    throw new APIerror(
      409,
      "There already exists an account with that username/email ",
      [],
    );
  }

  User.create({
    email,
    username,
    password,
    isEmailVerified: false,
  });

  const { unHashedToken, hashedToken, tokenExpiry } =
    User.generateTemporaryTokens();

  User.emailVerificationToken = hashedToken;
  User.emailVerificationExpiry = tokenExpiry;

  await User.save({ ValidateBeforeSave: false });

  await sendEmail({
    email: User?.email,
    subject: "Please verify your email",
    mailgenContent: emailVerificationMailgenContent(
      User.username,
      `${req.protocol}://${req.get("host")}/api/v1/users/verify-email/${unHashedToken}`,
    ),
  });

  const createdUser = await User.findById(User, _id).select(
    "-password -refreshToken -emailVerificationToken -emailVerificationExpiry",
  );

  if (!createdUser) {
    throw new APIerror(501, "Something went wrong while registering the user");
  }

  return res
    .status(201)
    .json(
      new APIresponse(
        200,
        { User: createdUser },
        "User registered successfully and verification email has been sent to your email",
      ),
    );
});

const login = asyncHandeler(async (req, res) => {
  const { email, password, username } = req.body;

  if (!email) {
    throw new APIerror(400, "email is required");
  }

  const user = await User.findOne({ email });

  if (!user) {
    throw new APIerror(400, "user does not exist");
  }

  const ispasswordvalid = await user.isPasswordcorrect(password);

  if (!ispasswordvalid) {
    throw new APIerror(400, "password is incorrect");
  }

  const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(
    user._id,
  );

  const loggedinUser = await User.findById(User, _id).select(
    "-password -refreshToken -emailVerificationToken -emailVerificationExpiry",
  );

  const option = {
    http: true,
    secure: true,
  };

  return res
    .status(200)
    .cookie("accessToken", accessToken, option)
    .cookie("refreshToken", refreshToken, option)
    .json(
      new APIresponse(
        200,
        {
          user: loggedinUser,
          accessToken,
          refreshToken,
        },
        "User logged in successfully",
      ),
    );
});

const logoutUser = asyncHandeler(async (req, res) => {
  await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: {
        refreshToken: "",
      },
    },
    {
      new: true,
    },
  );
  const options = {
    httpOnly: true,
    secure: true,
  };
  return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new APIresponse(200, {}, "User logged out successfully"));
});

const getCurrentUser = asyncHandeler(async (req, res) => {
  return res
    .status(200)
    .json(new APIresponse(200, req.user, "Current User fetched successfully"));
});
const verifyEmail = asyncHandeler(async (req, res) => {
  const { verificationToken } = req.params;

  if (!verificationToken) {
    throw new APIerror(400, "Email verification token is missing");
  }

  let hashedToken = crypto
    .createHash("sha256")
    .update(verificationToken)
    .digest("hex");

  const user = await User.findOne({
    emailVerificationToken: hashedToken,
    emailVerificationExpiry: { $gt: date.now() },
  });

  if (!user) {
    throw new APIerror(
      400,
      "Email verification token is either missing or invalid",
    );
  }

  user.emailVerificationToken = undefined;
  user.emailVerificationExpiry = undefined;

  user.isEmailVerified = true;
  await user.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(
      new APIresponse(
        200,
        { isEmailVerified: true },
        "Email is verified successfully",
      ),
    );
});
const resendEmailVerification = asyncHandeler(async (req, res) => {
  const user = await User.findById(req.user?._id);

  if (!user) {
    throw new APIerror(404, "User does not exist ");
  }

  if (user.isEmailVerified) {
    throw new APIerror(409, "Email is already verified  ");
  }

  const { unHashedToken, hashedToken, tokenExpiry } =
    User.generateTemporaryTokens();

  User.emailVerificationToken = hashedToken;
  User.emailVerificationExpiry = tokenExpiry;

  await User.save({ ValidateBeforeSave: false });

  await sendEmail({
    email: User?.email,
    subject: "Please verify your email",
    mailgenContent: emailVerificationMailgenContent(
      User.username,
      `${req.protocol}://${req.get("host")}/api/v1/users/verify-email/${unHashedToken}`,
    ),
  });

  return res
    .status(200)
    .json(
      new APIresponse(
        200,
        {},
        "Mail has been sent to your Email ID successfully",
      ),
    );
});
const refreshAccessToken = asyncHandeler(async (req, res) => {
  const incomingRefreshToken =
    req.cookies.refreshToken || req.body.refreshToken;

  if (!incomingRefreshToken) {
    throw new APIerror(401, "unauthorized access");
  }

  try {
    const decodedToken = jwt.verify(
      incomingRefreshToken,
      process.env.REFRESH_TOKEN_SECRET,
    );
    const user = await User.findById(decodedToken?._id);

    if (!user) {
      throw new APIerror(401, "Invalid refresh token ");
    }

    if (incomingRefreshToken !== user?.refreshToken) {
      throw new APIerror(401, " refresh token is expired ");
    }

    const options = {
      httpOnly: true,
      secure: true,
    };

    const { accessToken, refreshToken: newRefreshToken } =
      await generateAccessAndRefreshTokens(user._id);

    user.refreshToken = newRefreshToken;
    await user.save();

    return res
      .status(200)
      .cookie("accessToken", accessToken, options)
      .cookie("refreshToken", newRefreshToken, options)
      .json(
        new APIresponse(
          200,
          { accessToken, refreshToken: newRefreshToken },
          "accessToken refreshed successfully",
        ),
      );
  } catch (error) {
    throw new APIerror(401, "Invalid refersh token");
  }
});

// const getCurrentUser = asyncHandeler(async(req,res)=>{})

export {
  registerUser,
  login,
  logoutUser,
  verifyEmail,
  getCurrentUser,
  resendEmailVerification,
  refreshAccessToken,
};
