import cors from "cors";
import express from "express";
import http from "http";
import { ExpressPeerServer } from "peer";

const app = express();
app.use(cors());
const server = http.createServer(app);

// Create PeerJS signaling server
const peerServer = ExpressPeerServer(server, {
  path: "/myapp",
});

app.use("/peerjs", peerServer);

app.get("/", (_, res) => {
  res.send("PeerJS server is running");
});

const PORT = 9000;
server.listen(PORT, () => console.log(`🚀 PeerJS server running on :${PORT}`));
