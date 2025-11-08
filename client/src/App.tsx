import Peer, { type DataConnection } from "peerjs";
import { useEffect, useState } from "react";

function App() {
  const [peer, setPeer] = useState<Peer | null>(null);
  const [peerId, setPeerId] = useState("");
  const [connections, setConnections] = useState<DataConnection[]>([]);
  const [role, setRole] = useState<"sender" | "receiver" | null>(null);
  const [targetIds, setTargetIds] = useState("");
  const [jsonText, setJsonText] = useState("");
  const [logs, setLogs] = useState<string[]>([]);

  useEffect(() => {
    const p = new Peer({
      host: "localhost",
      port: 9000,
      path: "/peerjs/myapp",
    });

    p.on("open", (id) => {
      setPeerId(id);
      log(`My Peer ID: ${id}`);
    });

    p.on("connection", (conn) => {
      log(`New connection from ${conn.peer}`);
      conn.on("data", (data) => {
        log(`Received from ${conn.peer}: ${JSON.stringify(data)}`);
      });
      setConnections((prev) => [...prev, conn]);
    });

    setPeer(p);
    return () => p.destroy();
  }, []);

  const log = (msg: string) => setLogs((prev) => [...prev, msg]);

  // Connect sender to multiple receivers
  const connectToReceivers = () => {
    if (!peer) return;
    const ids = targetIds.split(",").map((id) => id.trim());
    ids.forEach((id) => {
      const conn = peer.connect(id);
      conn.on("open", () => {
        log(`Connected to receiver ${id}`);
        setConnections((prev) => [...prev, conn]);
      });
    });
  };

  const sendJson = () => {
    try {
      const parsed = JSON.parse(jsonText);
      connections.forEach((c) => c.send(parsed));
      log(`Sent to ${connections.length} peers: ${jsonText}`);
    } catch {
      log("Invalid JSON");
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Peer.js Group Demo</h2>

      {!role && (
        <div>
          <button onClick={() => setRole("sender")}> Sender</button>
          <button onClick={() => setRole("receiver")}> Receiver</button>
        </div>
      )}

      <p>
        Your Peer ID: <b>{peerId}</b>
      </p>

      {role === "sender" && (
        <div>
          <h3>Connect to Receivers</h3>
          <input
            placeholder="Receiver IDs (comma separated)"
            value={targetIds}
            onChange={(e) => setTargetIds(e.target.value)}
            style={{ width: "100%" }}
          />
          <button onClick={connectToReceivers}>Connect</button>

          <h3>Send JSON</h3>
          <textarea
            placeholder='{"x": 1, "y": 2}'
            rows={4}
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            style={{ width: "100%" }}
          />
          <button onClick={sendJson}>Send to all</button>
        </div>
      )}

      {role === "receiver" && (
        <div>
          <h3>Waiting for sender to connect...</h3>
        </div>
      )}

      <hr />
      <h4>Logs:</h4>
      <pre>{logs.join("\n")}</pre>
    </div>
  );
}

export default App;
