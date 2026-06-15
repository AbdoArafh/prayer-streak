import { Database } from "bun:sqlite";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";

const db = new Database("server/db/prayer.db");
const JWT_SECRET = process.env.JWT_SECRET || "super-secret-key";
const PORT = process.env.PORT || 4500;

const server = Bun.serve({
  port: PORT,
  async fetch(req) {
    const url = new URL(req.url);
    const method = req.method;

    // CORS headers
    const headers = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Content-Type": "application/json",
    };

    if (method === "OPTIONS") {
      return new Response(null, { headers });
    }

    // Middleware for Auth
    const getAuthUser = (req: Request) => {
      const authHeader = req.headers.get("Authorization");
      if (!authHeader) return null;
      const token = authHeader.split(" ")[1];
      try {
        return jwt.verify(token, JWT_SECRET) as { id: string; email: string };
      } catch (e) {
        return null;
      }
    };

    // REGISTER
    if (url.pathname === "/api/auth/register" && method === "POST") {
      const { email, password } = await req.json();
      if (!email || !password) return new Response(JSON.stringify({ error: "Email and password required" }), { status: 400, headers });
      
      const password_hash = await bcrypt.hash(password, 10);
      const id = uuidv4();
      
      try {
        db.run("INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)", [id, email, password_hash]);
        const token = jwt.sign({ id, email }, JWT_SECRET);
        return new Response(JSON.stringify({ token, user: { id, email } }), { headers });
      } catch (e) {
        return new Response(JSON.stringify({ error: "User already exists" }), { status: 400, headers });
      }
    }

    // LOGIN
    if (url.pathname === "/api/auth/login" && method === "POST") {
      const { email, password } = await req.json();
      const user: any = db.query("SELECT * FROM users WHERE email = ?").get(email);
      
      if (!user || !(await bcrypt.compare(password, user.password_hash))) {
        return new Response(JSON.stringify({ error: "Invalid credentials" }), { status: 401, headers });
      }
      
      const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET);
      return new Response(JSON.stringify({ token, user: { id: user.id, email: user.email } }), { headers });
    }

    // AUTH ME
    if (url.pathname === "/api/auth/me" && method === "GET") {
      const user = getAuthUser(req);
      if (!user) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers });
      return new Response(JSON.stringify({ user }), { headers });
    }

    // LOG PRAYER
    if (url.pathname === "/api/prayers/log" && method === "POST") {
      const user = getAuthUser(req);
      if (!user) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers });
      
      const { date, prayer_name, status } = await req.json();
      const id = uuidv4();
      
      db.run(
        "INSERT INTO prayer_logs (id, user_id, date, prayer_name, status) VALUES (?, ?, ?, ?, ?) " +
        "ON CONFLICT(user_id, date, prayer_name) DO UPDATE SET status = excluded.status",
        [id, user.id, date, prayer_name, status ? 1 : 0]
      );
      
      return new Response(JSON.stringify({ success: true }), { headers });
    }

    // GET PRAYERS
    if (url.pathname === "/api/prayers" && method === "GET") {
      const user = getAuthUser(req);
      if (!user) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers });
      
      const logs = db.query("SELECT * FROM prayer_logs WHERE user_id = ?").all(user.id);
      return new Response(JSON.stringify(logs), { headers });
    }

    // LEADERBOARD
    if (url.pathname === "/api/leaderboard" && method === "GET") {
      // Leaderboard: Count days where user completed all 5 prayers
      const leaderboard = db.query(`
        SELECT u.email, COUNT(*) as score
        FROM users u
        JOIN (
          SELECT user_id, date
          FROM prayer_logs
          WHERE status = 1
          GROUP BY user_id, date
          HAVING COUNT(*) = 5
        ) completed_days ON u.id = completed_days.user_id
        GROUP BY u.id
        ORDER BY score DESC
        LIMIT 10
      `).all();
      return new Response(JSON.stringify(leaderboard), { headers });
    }

    return new Response("Not Found", { status: 404 });
  },
});

console.log(`Server running at http://localhost:${PORT}`);
