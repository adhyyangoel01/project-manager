import { validationresult } from "express-validator";
import APIerror from "../controllers/";

export const validate = (req, res, next) => {
  const errors = validationresult(req);
  if (errors.isEmpty()) {
    return next();
  }
  const extractederrors = [];
  errors.array().map((err) => extractederrors.push({ [err.path]: err.mes }));
  throw new APIerror(422, "Recieved data is not valid", extractederrors);
};
