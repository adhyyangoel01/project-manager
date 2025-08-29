import {APIresponse} from "../utils/api-response.js";
import { asyncHandeler } from "../utils/async-handeler.js";
//not one of the best methods but the most basic one
/*const healthcheck = async (req, res) => {
  try {
    const user = await getUSerfromDB()
    res
      .status(200)
      .json(new APIresponse(200, { message: "Server is running" }));
  } catch (error) {
    next(err)
  }
};*/

const healthcheck = asyncHandeler(async (req, res) => {
  res.status(200).json(new APIresponse(200, { message: "Server is running" }));
});

export { healthcheck };
