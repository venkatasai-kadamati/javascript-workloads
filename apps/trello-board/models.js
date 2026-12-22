const mongoose = require("mongoose");

mongoose.connect(process.env.MONGODB_URI);

// schema
const userSchema = mongoose.Schema({
  username: String,
  password: String,
});

const organizationSchema = mongoose.Schema({
  title: String,
  description: String,
  admin: { ref: "users", type: mongoose.Schema.Types.ObjectId },
  members: [mongoose.Schema.Types.ObjectId],
});

// models
const userModel = mongoose.model("users", userSchema);
const organizationModel = mongoose.model("organizations", organizationSchema);

// exports
module.exports = {
  userModel,
  organizationModel,
};
