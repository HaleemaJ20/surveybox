import mongoose from "mongoose";

const questionSchema = new mongoose.Schema({
  text: { type: String, required: true },
  type: { type: String, enum: ["text", "single", "multiple"], default: "single" },
  options: [{ text: String }],
});

const pollSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    questions: [questionSchema],
  },
  { timestamps: true }
);

export default mongoose.model("Poll", pollSchema);