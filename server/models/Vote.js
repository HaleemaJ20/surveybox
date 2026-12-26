import mongoose from "mongoose";

const voteSchema = new mongoose.Schema(
  {
    pollId: { type: mongoose.Schema.Types.ObjectId, ref: "Poll", required: true },
    answers: [{ questionId: String, optionId: String }],
  },
  { timestamps: true }
);

export default mongoose.model("Vote", voteSchema);