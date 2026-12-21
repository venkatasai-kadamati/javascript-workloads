const mongoose = require("mongoose");

// connect mongodb
if (!process.env.MONGODB_URI) {
  throw new Error("MONGODB_URI is not set");
}
mongoose.connect(process.env.MONGODB_URI);
// create schema
const userSchema = mongoose.Schema({
  userName: String,
  password: String,
});

const todoSchema = mongoose.Schema({
  title: String,
  description: String,
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "users" },
});

// use schema to create live models
const userModel = mongoose.model("users", userSchema);
const todoModel = mongoose.model("todos", todoSchema);

module.exports = {
  userModel,
  todoModel,
};
