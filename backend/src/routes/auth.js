import express from "express";

const app = express();
const router = express.Router();

router.get("/", (req, res) => {
  res.send("All users");
});

router.post("/", (req, res) => {
  res.send("Create user");
});

export default router;
