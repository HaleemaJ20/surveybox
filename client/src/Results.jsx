import { useEffect, useState } from "react";

export default function Results({ pollId }) {
  const [results, setResults] = useState([]);

  useEffect(() => {
    async function load() {
      try {
        //home wifi testing
        const res = await fetch(`http://${window.location.hostname}:5000/api/polls/${pollId}/results`); 
        if (res.ok) setResults(await res.json());
      } catch {
        // try again on the next refresh
      }
    }
    load();
    const timer = setInterval(load, 3000);
    return () => clearInterval(timer);
  }, [pollId]);

  return results.map((q) => (
    <table key={q.id} style={{ margin: "20px auto" }}>
      <thead>
        <tr><th>Option</th><th>Votes</th></tr>
      </thead>
      <tbody>
        {q.options.map((o) => (
          <tr key={o.id}><td>{o.text}</td><td>{o.count}</td></tr>
        ))}
      </tbody>
    </table>
  ));
}