import { useEffect, useState } from "react";
import Results from "./Results.jsx";

export default function VotePage({ pollId }) {
  const [poll, setPoll] = useState(null);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState({});
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch(`http://${window.location.hostname}:5000/api/polls/${pollId}`)
      .then((res) => res.json())
      .then((data) => (data.error ? setError(data.error) : setPoll(data)))
      .catch(() => setError("Could not reach the server"));
  }, [pollId]);

  async function submitVote() {
    const answers = Object.entries(selected).map(([questionId, optionId]) => ({ questionId, optionId }));
    try {
        const res = await fetch(`http://${window.location.hostname}:5000/api/polls/${pollId}/votes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const data = await res.json();
      setMessage(data.message || data.error);
    } catch {
      setMessage("Could not reach the server");
    }
  }

  if (error) return <p>{error}</p>;
  if (!poll) return <p>Loading...</p>;

  return (
    <div>
      <h1>{poll.title}</h1>
      {poll.questions.map((q) => (
        <div key={q._id}>
          <h3>{q.text}</h3>
          {q.options.map((opt) => (
            <p key={opt._id}>
              <label>
                <input
                  type="radio"
                  name={q._id}
                  onChange={() => setSelected({ ...selected, [q._id]: opt._id })}
                />{" "}
                {opt.text}
              </label>
            </p>
          ))}
        </div>
      ))}
      <button onClick={submitVote}>Vote</button>
      <p>{message}</p>
      <Results pollId={pollId} />
    </div>
  );
}