const express = require("express");
const jwt = require("jsonwebtoken");
const app = express();

// import auth mdlw
const { authMiddleware } = require("./middleware");
// import models
const { userModel, todoModel } = require("./models");

// json parser middleware
app.use(express.json());

// 4 endpoints
app.post("/signup", async (req, res) => {
  const userName = req.body.userName;
  const password = req.body.password;

  const userExists = await userModel.findOne({
    userName: userName,
    password: password,
  });

  if (userExists) {
    res.status(409).json({
      message: "user with this username already exists",
    });

    return;
  }

  const newUser = await userModel.create({
    userName: userName,
    password: password,
  });

  res.status(201).json({
    message: "new user created",
    newUser,
  });

  // if user is exists reject
  // new user -> save in db
  // return the user object id
});

app.post("/signin", async (req, res) => {
  const userName = req.body.userName;
  const password = req.body.password;

  const userExists = await userModel.findOne({
    userName: userName,
    password: password,
  });

  if (!userExists) {
    res.status(403).json({
      message: "invalid credentials",
    });

    return;
  }

  const token = jwt.sign(
    {
      userId: userExists.id,
    },
    process.env.JWT_SECRET,
  );

  res.status(200).json({
    message: "signed in - token created",
    token: token,
  });
  // check username/ password
  // generate the token
  // send back the token
});

app.post("/create-todos", authMiddleware, async (req, res) => {
  const title = req.body.title;
  const description = req.body.description;
  const userId = req.userId;

  const todo = await todoModel.create({
    title: title,
    description: description,
    userId: userId,
  });

  // title + description
  // then add user + todo
  res.status(201).json({
    message: "new todo created",
    todo: todo,
  });
});

app.get("/todos", authMiddleware, async (req, res) => {
  const userId = req.userId;

  // return all todo's of userId
  const todos = await todoModel.find({
    userId: userId,
  });

  res.status(201).json({
    todos,
  });
});

app.get("/users", async (req, res) => {
  const listOfUsers = await userModel.find();
  res.status(200).json({ listOfUsers });
});

// delete todo
app.delete("/delete-todo/:todoId", authMiddleware, async (req, res) => {
  const userId = req.userId;
  const todoId = req.params.todoId; // string

  const deleted = await todoModel.deleteOne({
    _id: todoId,
    userId: userId, // ensures user's can delete their own todo's
  });

  if (!deleted) {
    res.status(404).json({ message: "todo not found" });
    return;
  }

  res.status(204).send();
});

app.listen(3000, () => console.log("server is running at port: 3000"));
