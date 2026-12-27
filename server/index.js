import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import Poll from "./models/Poll.js";
import Vote from "./models/Vote.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("SurveyBox server is running and connected to the database.");
});

app.post("/api/polls", async (req, res) => {
  try {
    const poll = await Poll.create({ title: req.body.title, questions: req.body.questions });
    res.status(201).json(poll);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get("/api/polls/:id", async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id);
    if (!poll) return res.status(404).json({ error: "Poll not found" });
    res.json(poll);
  } catch {
    res.status(400).json({ error: "Invalid poll ID" });
  }
});

app.post("/api/polls/:id/votes", async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id);
    if (!poll) return res.status(404).json({ error: "Poll not found" });

    const answers = req.body.answers || [];
    const valid =
      answers.length === poll.questions.length &&
      poll.questions.every((q) =>
        answers.some((a) => a.questionId === q.id && q.options.some((o) => o.id === a.optionId))
      );
    if (!valid) return res.status(400).json({ error: "Please answer every question" });

    await Vote.create({ pollId: poll._id, answers });
    res.status(201).json({ message: "Vote saved" });
  } catch {
    res.status(400).json({ error: "Could not save vote" });
  }
});

app.get("/api/polls/:id/results", async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id);
    if (!poll) return res.status(404).json({ error: "Poll not found" });

    const votes = await Vote.find({ pollId: poll._id });
    const results = poll.questions.map((q) => ({
      id: q.id,
      text: q.text,
      options: q.options.map((o) => ({
        id: o.id,
        text: o.text,
        count: votes.filter((v) => v.answers.some((a) => a.optionId === o.id)).length,
      })),
    }));
    res.json(results);
  } catch {
    res.status(400).json({ error: "Could not load results" });
  }
});

async function findOwnPoll(req, res) {
  const poll = await Poll.findById(req.params.id).select("+editKey");
  if (!poll) res.status(404).json({ error: "Poll not found" });
  else if (!poll.editKey || poll.editKey !== req.get("x-edit-key"))
    res.status(403).json({ error: "Not allowed" });
  else return poll;
}

app.put("/api/polls/:id", async (req, res) => {
  try {
    const poll = await findOwnPoll(req, res);
    if (!poll) return;
    if (await Vote.exists({ pollId: poll._id }))
      return res.status(409).json({ error: "Cannot edit after voting has started" });
    poll.set({ title: req.body.title, questions: req.body.questions });
    await poll.save();
    res.json({ message: "Poll updated" });
  } catch {
    res.status(400).json({ error: "Could not update poll" });
  }
});

app.delete("/api/polls/:id", async (req, res) => {
  try {
    const poll = await findOwnPoll(req, res);
    if (!poll) return;
    await Vote.deleteMany({ pollId: poll._id });
    await poll.deleteOne();
    res.json({ message: "Poll deleted" });
  } catch {
    res.status(400).json({ error: "Could not delete poll" });
  }
});

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("Database connected");
    app.listen(5000, () => console.log("Server on port 5000"));
  })
  .catch((err) => console.log("Database error:", err.message));