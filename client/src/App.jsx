import { useState } from "react";

const API = `http://${window.location.hostname}:5000/api/polls`;

export default function App() {
  // load your last poll, if this browser has one
  const [saved, setSaved] = useState(() => JSON.parse(localStorage.getItem("myPoll")));
  const [title, setTitle] = useState(saved?.title || "");
  const [question, setQuestion] = useState(saved?.question || "");
  const [options, setOptions] = useState(saved?.options || ["", ""]);
  const [message, setMessage] = useState("");

  function remember(poll) {
    setSaved(poll);
    if (poll) localStorage.setItem("myPoll", JSON.stringify(poll));
    else localStorage.removeItem("myPoll");
  }

  function clearForm() {
    remember(null);
    setTitle("");
    setQuestion("");
    setOptions(["", ""]);
    setMessage("");
  }

  async function send(url, method, body) {
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json", "x-edit-key": saved?.key || "" },
      body: body && JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  }

  async function savePoll(e) {
    e.preventDefault();
    const body = {
      title,
      questions: [{ text: question, type: "single", options: options.map((text) => ({ text })) }],
    };
    try {
      const data = await send(saved ? `${API}/${saved.id}` : API, saved ? "PUT" : "POST", body);
      remember({ id: saved?.id || data._id, key: saved?.key || data.editKey, title, question, options });
      setMessage(saved ? "Poll updated" : "Poll created");
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function deletePoll() {
    if (!window.confirm("Delete this poll and its votes?")) return;
    try {
      await send(`${API}/${saved.id}`, "DELETE");
      clearForm();
      setMessage("Poll deleted");
    } catch (err) {
      setMessage(err.message);
    }
  }

  const link = saved && `${window.location.origin}/?poll=${saved.id}`;

  return (
    <form onSubmit={savePoll}>
      <h1>SurveyBox</h1>
      <p><input placeholder="Poll title" value={title} onChange={(e) => setTitle(e.target.value)} required /></p>
      <p><input placeholder="Your question" value={question} onChange={(e) => setQuestion(e.target.value)} required /></p>
      {options.map((opt, i) => (
        <p key={i}>
          <input
            placeholder={`Option ${i + 1}`}
            value={opt}
            onChange={(e) => setOptions(options.map((o, j) => (j === i ? e.target.value : o)))}
            required
          />
        </p>
      ))}
      <button type="button" onClick={() => setOptions([...options, ""])}>Add option</button>{" "}
      <button type="submit">{saved ? "Save changes" : "Create poll"}</button>
      {saved && (
        <p>
          <button type="button" onClick={deletePoll}>Delete poll</button>{" "}
          <button type="button" onClick={clearForm}>New poll</button>
        </p>
      )}
      {link && <p><a href={link}>{link}</a></p>}
      <p>{message}</p>
    </form>
  );
}