import { useState } from "react";

export default function App() {
  const [title, setTitle] = useState("");
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [message, setMessage] = useState("");

  function changeOption(index, value) {
    setOptions(options.map((opt, i) => (i === index ? value : opt)));
  }

  async function createPoll(e) {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:5000/api/polls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          questions: [
            { text: question, type: "single", options: options.map((text) => ({ text })) },
          ],
        }),
      });
      const data = await res.json();
      setMessage(res.ok ? `${window.location.origin}/?poll=${data._id}` : data.error);
    } catch {
      setMessage("Could not reach the server");
    }
  }

  return (
    <form onSubmit={createPoll}>
      <h1>SurveyBox</h1>
      <p><input placeholder="Poll title" value={title} onChange={(e) => setTitle(e.target.value)} required /></p>
      <p><input placeholder="Your question" value={question} onChange={(e) => setQuestion(e.target.value)} required /></p>
      {options.map((opt, i) => (
        <p key={i}>
          <input placeholder={`Option ${i + 1}`} value={opt} onChange={(e) => changeOption(i, e.target.value)} required />
        </p>
      ))}
      <button type="button" onClick={() => setOptions([...options, ""])}>Add option</button>{" "}
      <button type="submit">Create poll</button>
      <p>{message.startsWith("http") ? <a href={message}>{message}</a> : message}</p>
    </form>
  );
}