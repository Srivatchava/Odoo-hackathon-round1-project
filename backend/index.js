import express from "express";
import authRoute from "./routes/auth.js";

const app = express();
const router = express.Router();

app.use("/auth", authRoute);

app.get("/", (req, res) => {
  res.send("Root!");
});

app.listen(8000, () => {
  console.log("Listening at port 8000!");
});
