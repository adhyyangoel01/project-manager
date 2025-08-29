import { User } from "../models/user.model.js";
import APIresponse from "../utils/api-response.js";
import { asyncHandeler } from "../utils/async-handeler.js";
import { APIerror } from "../utils/api-error.js";
import { emailVerificationMailgenContent, sendEmail } from "../utils/mail.js";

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

export { registerUser };
