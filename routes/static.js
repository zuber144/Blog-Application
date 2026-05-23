const express = require("express");
const route = express.Router();
const BLOG = require("../models/blog");
const { CheckAuthentication } = require("../middleware/user");

route.get("/", async (req, res) => {
  const blogs = await BLOG.find({}).populate("createdBy", "fullname").sort({ createdAt: -1 });
  res.render("home", {
    allblogs: blogs,
  });
});

route.get("/login", (req, res) => {
  res.render("login");
});

route.get("/signup", (req, res) => {
  res.render("signup");
});

route.get("/blog", (req, res) => {
  res.render("blog");
});

route.get("/logout", (req, res) => {
  res.clearCookie("token").redirect("/");
});

// My Blogs — protected, shows only the logged-in user's blogs
route.get("/my-blogs", CheckAuthentication, async (req, res) => {
  const blogs = await BLOG.find({ createdBy: req.user._id }).populate(
    "createdBy",
    "fullname"
  );
  res.render("myblogs", { myblogs: blogs });
});

// Search blogs with optional filters
route.get("/search", async (req, res) => {
  const query = req.query.q || "";
  const sortBy = req.query.sort || "newest";

  let filter = {};
  if (query.trim()) {
    const regex = new RegExp(query.trim(), "i");
    filter = { $or: [{ title: regex }, { body: regex }] };
  }

  let sortOption = {};
  switch (sortBy) {
    case "oldest":
      sortOption = { createdAt: 1 };
      break;
    case "title_asc":
      sortOption = { title: 1 };
      break;
    case "title_desc":
      sortOption = { title: -1 };
      break;
    default:
      sortOption = { createdAt: -1 };
  }

  const blogs = await BLOG.find(filter)
    .populate("createdBy", "fullname")
    .sort(sortOption);

  res.render("search", {
    results: blogs,
    query: query,
    sort: sortBy,
  });
});

module.exports = route;
