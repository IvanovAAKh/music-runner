const http = require("http");
const fs = require("fs");
const path = require("path");
const { exec } = require("child_process");
const yts = require("yt-search");

const PORT = 3000;

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);

  if (url.pathname === "/api/commands") {
    const commands = fs.readFileSync(
      path.join(__dirname, "commands.json"),
      "utf-8"
    );
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(commands);
    return;
  }

  if (url.pathname === "/api/search") {
    const query = url.searchParams.get("q");
    if (!query) {
      res.writeHead(400, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "missing q param" }));
      return;
    }

    try {
      const results = await yts(query);
      const videos = results.videos.slice(0, 20);

      if (videos.length === 0) {
        res.writeHead(404, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "no videos found" }));
        return;
      }

      const random = videos[Math.floor(Math.random() * videos.length)];
      console.log(`Поиск: "${query}" → ${random.title}`);

      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ videoId: random.videoId, title: random.title }));
    } catch (err) {
      console.error("Ошибка поиска:", err.message);
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: err.message }));
    }
    return;
  }

  const html = fs.readFileSync(path.join(__dirname, "app.html"), "utf-8");
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end(html);
});

server.listen(PORT, () => {
  const addr = `http://localhost:${PORT}`;
  console.log(`MusicRunner запущен: ${addr}`);
  console.log("Открываю в браузере...\n");

  const cmd =
    process.platform === "win32"
      ? `start ${addr}`
      : process.platform === "darwin"
        ? `open ${addr}`
        : `xdg-open ${addr}`;
  exec(cmd);
});
