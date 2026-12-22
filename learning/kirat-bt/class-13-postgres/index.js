import { create } from "axios";
import express from "express";
const app = express();
import { Pool } from "pg";
const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is not set");

const pool = new Pool({
  connectionString: connectionString,
});

app.use(express.json());

// pg connection
// import { Pool } from "pg"
// endpoints -> signup + signin + todos (create + get)
app.post("/signup", async (req, res) => {
  const username = req.body.username;
  const password = req.body.password;
  const email = req.body.email;

  // check if username is present already
  const checkUsernameExistsQuery = `select username from users where username = '${username}'`;
  const resp = await pool.query(checkUsernameExistsQuery);

  if (resp.rows[0]) {
    res.status(409).json({
      message: "already username exists",
    });
  }

  // create entry now:
  const createUserQuery = `insert into users(username, password, email) values ('${username}', '${password}','${email}') returning id`;

  const userCreated = await pool.query(createUserQuery);

  res.json({
    message: "new user created",
    user_id: userCreated.rows[0],
  });
});

app.listen(3000, () => {
  console.log("running on port: 3000");
});
