import mongoose from "mongoose";

const questionSchema = new mongoose.Schema({
  text: { type: String, required: true },
  type: { type: String, enum: ["text", "single", "multiple"], default: "single" },
  options: [{ text: String }],
});

const pollSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    editKey: { type: String, default: () => crypto.randomUUID(), select: false },
    questions: [questionSchema],
  },
  { timestamps: true }
);

export default mongoose.model("Poll", pollSchema);