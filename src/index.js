//write common js in json file to get require and module to get import
import dotenv from "dotenv";
import app from "./app.js";

dotenv.config({
  path: "./.env",
});


const port = process.env.PORT || 3003;



app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
