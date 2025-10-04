import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createSession } from "../lib/api";

export default function HealthPage() {
  const [status, setStatus] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetch(import.meta.env.VITE_API_BASE.replace(/\/api\/?$/, "") + "/healthz")
      .then(res => res.json())
      .then(setStatus)
      .catch(err => setStatus({ error: err.message }));
  }, []);

  const handleCreateSession = async () => {
    try {
      const session = await createSession("web-user", 15);
      console.log(`Session created with ID: ${session.sessionId}`);
      const url = new URL(session.publicUrl);
      navigate(url.pathname);
    } catch (error) {
      console.error("Failed to create session:", error);
      // Optionally, show an error message to the user
    }
  };

  return (
    <main role="main" className="p-6">
      <h1>System Health</h1>
      {status ? (
        <pre>{JSON.stringify(status, null, 2)}</pre>
      ) : (
        <p>Loading...</p>
      )}
      <p>Map Vendor: {import.meta.env.VITE_MAP_VENDOR}</p>
      <p>API Base: {import.meta.env.VITE_API_BASE}</p>
      <div style={{ marginTop: '1rem' }}>
        <button
          onClick={handleCreateSession}
          style={{
            backgroundColor: '#3b82f6',
            color: 'white',
            fontWeight: 'bold',
            padding: '0.5rem 1rem',
            borderRadius: '0.25rem',
          }}
        >
          Create New Session
        </button>
      </div>
    </main>
  );
}
