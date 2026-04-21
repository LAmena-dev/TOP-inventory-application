import "dotenv/config";
import express from "express";
import cors from "cors";

const app = express();

app.use(cors(
  // {origin: ""}
));
app.use(express.json());

const PORT = process.env.PORT || 3000;
app.listen(PORT, (error) => {
  if (error) {
    throw error;
  }
  console.log(`Server is running on port ${PORT}`);
});