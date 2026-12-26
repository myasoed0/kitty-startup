import * as express from "express";
import * as fs from "fs";
import * as path from "path";

const app = express();
app.set("views", path.join(__dirname, "/"));
app.set("view engine", "jade");

const backendUrl = process.env.BACKEND_URL || "http://backend:3000";
const socketPath = process.env.SOCKET_PATH || "/run/frontend/frontend.sock";

app.get("/health", (_req, res) => {
    res.status(200).send("ok");
});

app.get("/", async (_req, res) => {
    try {
        const response = await fetch(`${backendUrl}/cat_get`, {
            signal: AbortSignal.timeout(10000),
        });

        if (!response.ok) {
            throw new Error(`Backend returned HTTP ${response.status}`);
        }

        const catUrl = (await response.text()).trim();
        if (!catUrl) {
            throw new Error("Backend returned an empty cat image URL");
        }

        res.render("index.jade", {
            title: "KITTY Frontend",
            cat_url: catUrl,
        });
    } catch (error) {
        console.error("Unable to get a cat image:", error);
        res.status(502).send("Не удалось получить изображение котика. Попробуйте обновить страницу.");
    }
});

// A named Docker volume is shared with the frontend Nginx container.
// Remove a stale socket left behind by an unclean container shutdown.
fs.mkdirSync(path.dirname(socketPath), { recursive: true });
if (fs.existsSync(socketPath)) {
    fs.unlinkSync(socketPath);
}

const server = app.listen(socketPath, () => {
    // Nginx runs as an unprivileged user in its container, so it must be
    // allowed to connect to the Unix domain socket through the shared volume.
    fs.chmodSync(socketPath, 0o666);
    console.log(`Frontend app listening on Unix socket ${socketPath}`);
});

server.on("error", (error: Error) => {
    console.error("Frontend server failed to start:", error);
    process.exit(1);
});
