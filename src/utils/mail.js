import Mailgen from "mailgen";
import nodemailer from "nodemailer";

const sendEmail = async (options) => {
  const mailGenerator = new Mailgen({
    theme: "default",
    product: {
      name: "Task-Manager",
      link: "http://taskmanagerlink.com",
    },
  });

  const emailtextual = mailGenerator.generatePlaintext(options.mailgenContent);
  const emailHTML = mailGenerator.generate(options.mailgenContent);

  const transporter = nodemailer.createTransport({
    host: process.env.MAIL_TRAP_HOST,
    port: process.env.MAIL_TRAP_PORT,
    auth: {
      user: process.env.MAIL_TRAP_USER,
      pass: process.env.MAIL_TRAP_PASS,
    },
  });

  const mail = {
    from: "mail.taskmanager@example.com",
    to: options.email,
    subject: options.subject,
    text: emailtextual,
    HTML: emailHTML,
  };

  try {
    await transporter.sendMail(mail);
  } catch (error) {
    console.error(
      "Email service failed,Make sure you have provided your mailtrap credentials in your env file ",
      error,
    );
  }
};

const emailVerificationMailgenContent = (username, verificationURL) => {
  return {
    body: {
      name: username,
      intro: "Welcome to our app! We are excited to have you here with us",
      action: {
        instructions:
          "to verify your email please click on the following button",
        button: {
          color: "#1affd9",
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

export {
  emailVerificationMailgenContent,
  forgotPasswordMailContent,
  sendEmail,
};
