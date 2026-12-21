const express = require("express");
const jwt = require("jsonwebtoken");
const { authMiddleware } = require("./middleware");

const app = express();

// json parsing middleware
app.use(express.json());

let userId = 1;
const USERS = [];
// sample user: { id: 1, username: "venkatasai", password: "venkatasai" }

let organizationId = 1;
const ORGANIZATIONS = [];
//  sample org: [{id:1, title:"100xdev", description: "learning code", admin: 1, members: [2,3,4]}];

// default - landing page
app.get("/", (req, res) => {
  res.send("trello landing page");
});

// ! signup routes
app.post("/signup", (req, res) => {
  const username = req.body.username;
  const password = req.body.password;

  const userExists = USERS.find((u) => u.username == username);

  if (userExists) {
    // if user exists - reject and send bad user creation
    res.status(411).json({
      message: `user with ${username} already exists`,
    });

    return;
  }

  USERS.push({
    id: userId++,
    username: username,
    password: password,
  });

  res.json({
    message: "you have signed up successfully",
    USERS,
  });
  // first capture the inputs
  // check for dup
  // if already exists reject
  // if not insert with id++
});

// ! signin routes
app.post("/signin", (req, res) => {
  const username = req.body.username;
  const password = req.body.password;

  const userExists = USERS.find(
    (u) => u.username === username && u.password === password,
  );

  if (!userExists) {
    res.status(403).json({
      message: "incorrect credentials",
    });

    return;
  }

  const token = jwt.sign({ userId: userExists.id }, "trello-board");
  // sign(payload, secretkey)
  // check user
  // if valid -> generate token
  // send the token back and save it in localstorage (from frontend)

  res.json({ token });
});

// ! organization routes
// protected route -> auth middleware
app.post("/organizations", authMiddleware, (req, res) => {
  const userId = req.userId;
  const title = req.body.title;
  const description = req.body.description;

  ORGANIZATIONS.push({
    id: organizationId++,
    title: title,
    description: description,
    admin: userId,
    members: [],
  });

  res.json({
    message: "organization created",
    id: organizationId - 1,
    ORGANIZATIONS,
  });
  // verify the bearer using token through auth middleware
  // once done -> create an org with the user as admin (userid)
});

// protected route -> auth middleware
app.post("/add-members", authMiddleware, (req, res) => {
  const userId = req.userId;
  const organizationId = req.body.organizationId;
  const memberUsername = req.body.memberUsername;

  const org = ORGANIZATIONS.find(
    (o) => o.id === organizationId && o.admin === userId,
  );

  if (!org) {
    res.status(411).json({
      message:
        "either the organization doesn't exist (or) the user isn't the admin",
    });

    return;
  }

  const memberUser = USERS.find((u) => u.username === memberUsername);

  if (!memberUser) {
    res.status(411).json({
      message: "member user doesn't exist",
    });

    return;
  }

  // already mmeber is prsent of org or not
  // grab orgid, in that in mmebers is the mmeberUserId present?
  ORGANIZATIONS.find((o) => o.members);

  org.members.push(memberUser.id);

  res.json({
    message: "new member added to org",
  });

  // once a user is logged into a organization, one can try to add if they are admin using emails
  // get the required information - userId, organizationId, invitee email
  // check if he is the admin
  // then add if the invitee exists. but check if the member is not already a member of the org
});

// listen at port
app.listen(3000, () => {
  // if successful
  console.log("running on port: 3000");
});
