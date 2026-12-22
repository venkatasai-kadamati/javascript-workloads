const express = require("express");
const jwt = require("jsonwebtoken");
const { authMiddleware } = require("./middleware");
const { userModel, organizationModel } = require("./models");

const app = express();

// json parsing middleware
app.use(express.json());

// sample user: { id: 1, username: "venkatasai", password: "venkatasai" }
//  sample org: [{id:1, title:"100xdev", description: "learning code", admin: 1, members: [2,3,4]}];

// default - landing page
app.get("/", (req, res) => {
  res.send("trello landing page");
});

// ! signup routes
app.post("/signup", async (req, res) => {
  const username = req.body.username;
  const password = req.body.password;

  const userExists = await userModel.findOne({ username: username });

  if (userExists) {
    // if user exists - reject and send bad user creation
    res.status(409).json({
      message: `user with ${username} already exists`,
    });

    return;
  }

  const newUser = await userModel.create({
    username: username,
    password: password,
  });

  res.json({
    message: "you have signed up successfully",
    id: newUser._id,
  });

  // first capture the inputs
  // check for dup
  // if already exists reject
  // if not insert with id++
});

// ! signin routes
app.post("/signin", async (req, res) => {
  const username = req.body.username;
  const password = req.body.password;

  const userExists = await userModel.findOne({
    username: username,
    password: password,
  });

  if (!userExists) {
    res.status(403).json({
      message: "incorrect credentials",
    });

    return;
  }

  const token = jwt.sign({ userId: userExists._id }, "trello-board");
  // sign(payload, secretkey)
  // check user
  // if valid -> generate token
  // send the token back and save it in localstorage (from frontend)

  res.json({ token });
});

// ! organization routes
// protected route -> auth middleware
app.post("/organizations", authMiddleware, async (req, res) => {
  const userId = req.userId;

  const newOrg = await organizationModel.create({
    title: req.body.title,
    description: req.body.description,
    admin: userId,
    members: [],
  });

  res.json({
    message: "organization created",
    organizationId: newOrg._id,
  });
  // verify the bearer using token through auth middleware
  // once done -> create an org with the user as admin (userid)
});

// protected route -> auth middleware
app.post("/add-members", authMiddleware, async (req, res) => {
  const userId = req.userId;
  const organizationId = req.body.organizationId;
  const memberUsername = req.body.memberUsername;

  const org = await organizationModel.findOne({
    _id: organizationId,
    admin: userId,
  });

  if (!org) {
    res.status(403).json({
      message:
        "either the organization doesn't exist (or) the user isn't the admin",
    });

    return;
  }

  const memberUser = await userModel.findOne({
    username: memberUsername,
  });

  if (!memberUser) {
    res.status(411).json({
      message: "member user doesn't exist",
    });

    return;
  }

  // already mmeber is prsent of org or not
  // grab orgid, in that in mmebers is the memberUserId present
  org.members.push(memberUser._id);
  await org.save();

  res.json({
    message: "new member added to org",
  });

  // once a user is logged into a organization, one can try to add if they are admin using emails
  // get the required information - userId, organizationId, invitee email
  // check if he is the admin
  // then add if the invitee exists. but check if the member is not already a member of the org
});

// protected route -> auth middleware
app.delete("/delete-member", authMiddleware, async (req, res) => {
  const userId = req.userId;
  const organizationId = req.body.organizationId;
  const memberUsername = req.body.memberUsername;

  const org = await organizationModel.findOne({
    _id: organizationId,
    admin: userId,
  });

  if (!org) {
    res.status(403).json({
      message: "either the org doesn't exist (or) user isn't the admin",
    });

    return;
  }

  const memberUser = await userModel.findOne({
    username: memberUsername,
  });

  if (!memberUser) {
    res.status(411).json({
      message: "member user doesn't exist",
    });

    return;
  }

  const memberId = memberUser._id;

  console.log("printing memberId:", memberId);

  // if member exists, check if he is present in org
  const memberIsPartOfOrg = org.members.some((m) => m.equals(memberId));

  console.log("printing memberIsPartOfOrg:", memberIsPartOfOrg);

  if (!memberIsPartOfOrg) {
    res.status(404).json({
      message: "member isn't part of the org, first try to add him",
    });

    return;
  }

  console.log("printing before deletion:", org.members);

  org.members = org.members.filter((x) => !x.equals(memberId));
  console.log("printing after deletion:", org.members);
  await org.save();

  // note -> org.save() is sort of a commit step in sql

  // organizationId, what member to remove (memberUsername)
  // check if org exists first
  // check if i am the admin
  // check if the member exists first and then is part of the org?
  // delete the member
  res.status(204).send();
});

// protected route -> auth middleware
app.get("organizations", authMiddleware, (req, res) => {
  const userId = req.userId;

  const orgs = organizationModel.find({
    admin: userId,
  });

  // print all the organizations that admin (requesting user) has
  // first grab userId (admin)
  // org.find(userid)

  res.status(200).json({
    orgs,
  });
});

// listen at port
app.listen(3000, () => {
  // if successful
  console.log("running on port: 3000");
});
