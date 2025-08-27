import Mailgen from "mailgen";

const emailVerificationMailgenContent = (username, verificationURL) => {
  return {
    body: {
      name: username,
      intro: "Welcome to our app! We are excited to have you here with us",
      action: {
        instructions:
          "to verify your email please click on the following button",
        button: {
          colour: "#1affd9",
          text: "email verification",
          link: verificationURL,
        },
      },
      outro:
        "Need help, or have questions? Just reply to this email,we'd love to help",
    },
  };
};

const forgotPasswordMailContent = (username, passwordresetURL) => {
  return {
    body: {
      name: username,
      intro: "We have got a request to reset the password of your account",
      action: {
        instructions:
          "to reset your password, please click on the following button",
        button: {
          colour: "#1aff6e",
          text: "reset password",
          link: passwordresetURL,
        },
      },
      outro:
        "Need help, or have questions? Just reply to this email,we'd love to help",
    },
  };
};

export { emailVerificationMailgenContent, forgotPasswordMailContent };
