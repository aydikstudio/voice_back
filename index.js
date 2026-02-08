import express from "express";
import http from "http";
import cors from "cors";
import { Server } from "socket.io";

const PORT = 3001;
const FRONTEND_ORIGIN = "http://localhost:5173";

const app = express();
app.use(cors({ origin: FRONTEND_ORIGIN, credentials: true }));

app.get("/", (req, res) => {
  res.json({ ok: true, message: "backend is running" });
});

const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: FRONTEND_ORIGIN, credentials: true },
});

function mockTranslate(text, to = "en") {
  return `[${to}] ` + text.split("").reverse().join("");
}

io.on("connection", (socket) => {
  console.log("connected", socket.id);

  socket.on("translate:sentence", async (payload) => {
    try {
      const { id, text, from = "ru", to = "en" } = payload ?? {};

      if (!id || !text) {
        socket.emit("translation:error", {
          id: id ?? "no-id",
          error: "Invalid payload: id/text required",
        });
        return;
      }

      await new Promise((r) => setTimeout(r, 300));

      const translated = mockTranslate(text, to);

      socket.emit("translation:result", {
        id,
        original: text,
        translated,
        from,
        to,
      });
    } catch (e) {
      socket.emit("translation:error", {
        id: payload?.id ?? "no-id",
        error: "Server error",
      });
    }
  });

  socket.on("disconnect", () => {
    console.log("disconnected", socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`server on :${PORT}`);
});
