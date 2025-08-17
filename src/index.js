//write common js in json file to get require and module to get import
import dotenv from "dotenv";
import express from express;

dotenv.config({
  path: "./.env",
});

const app = express()
const port = process.env.PORT || 3003;

app.get('/',(req,res) =>{
  console.log("hello world");
})

app.get('/instagram',(req,res)=>{
  console.log("this is our instagram page");
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
