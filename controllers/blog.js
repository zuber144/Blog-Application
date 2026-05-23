const BLOG = require("../models/blog");
const COMMENT = require("../models/comments");
const fs = require("fs");
const path = require("path");

async function CreateBlog(req, res) {
  const body = req.body;

  // If file upload failed, req.file will be undefined
  if (!req.file) {
    return res
      .status(400)
      .send("Image upload failed. Make sure public/images folder exists.");
  }

  const blog = await BLOG.create({
    title: body.title,
    body: body.body,
    coverImageUrl: `/images/${req.file.filename}`,
    createdBy: req.user?._id,
  });
  res.redirect("/");
}

async function displayBlog(req, res) {
  const blog = await BLOG.findById(req.params.id).populate(
    "createdBy",
    "fullname"
  );
  if (!blog) return res.status(404).send("Blog not found");
  const comment = await COMMENT.find({ createdForBlog: blog._id }).populate(
    "createdBy",
    "fullname"
  );
  return res.render("display", {
    blog: blog,
    user: req.user,
    comments: comment,
  });
}

async function AddComment(req, res) {
  const blog = await BLOG.findById(req.params.id).populate(
    "createdBy",
    "fullname"
  );
  await COMMENT.create({
    body: req.body.comment,
    createdBy: req.user._id,
    createdForBlog: blog._id,
  });
  const comments = await COMMENT.find({ createdForBlog: blog._id }).populate(
    "createdBy",
    "fullname"
  );
  res.render("display", {
    blog: blog,
    user: req.user,
    comments: comments,
  });
}

async function EditBlogForm(req, res) {
  const blog = await BLOG.findById(req.params.id);
  if (!blog) return res.status(404).send("Blog not found");

  // Only the author can edit
  if (blog.createdBy.toString() !== req.user._id.toString()) {
    return res.status(403).send("You are not authorized to edit this blog");
  }

  res.render("edit", { blog: blog, user: req.user });
}

async function UpdateBlog(req, res) {
  const blog = await BLOG.findById(req.params.id);
  if (!blog) return res.status(404).send("Blog not found");

  // Only the author can update
  if (blog.createdBy.toString() !== req.user._id.toString()) {
    return res.status(403).send("You are not authorized to update this blog");
  }

  const updateData = {
    title: req.body.title,
    body: req.body.body,
  };

  // If a new cover image was uploaded, update it and delete the old one
  if (req.file) {
    // Delete old image file
    if (blog.coverImageUrl) {
      const oldImagePath = path.resolve(
        __dirname,
        "../public",
        blog.coverImageUrl.replace(/^\//, "")
      );
      fs.unlink(oldImagePath, () => {}); // ignore errors
    }
    updateData.coverImageUrl = `/images/${req.file.filename}`;
  }

  await BLOG.findByIdAndUpdate(req.params.id, updateData);
  res.redirect(`/blog/${req.params.id}`);
}

async function DeleteBlog(req, res) {
  const blog = await BLOG.findById(req.params.id);
  if (!blog) return res.status(404).send("Blog not found");

  // Only the author can delete
  if (blog.createdBy.toString() !== req.user._id.toString()) {
    return res.status(403).send("You are not authorized to delete this blog");
  }

  // Delete the cover image file
  if (blog.coverImageUrl) {
    const imagePath = path.resolve(
      __dirname,
      "../public",
      blog.coverImageUrl.replace(/^\//, "")
    );
    fs.unlink(imagePath, () => {}); // ignore errors
  }

  // Delete all comments for this blog
  await COMMENT.deleteMany({ createdForBlog: blog._id });

  // Delete the blog
  await BLOG.findByIdAndDelete(req.params.id);
  res.redirect("/");
}

async function UpdateComment(req, res) {
  const comment = await COMMENT.findById(req.params.commentId).populate('createdForBlog');
  if (!comment) return res.status(404).send("Comment not found");

  if (comment.createdBy.toString() !== req.user._id.toString()) {
    return res.status(403).send("You are not authorized to update this comment");
  }

  await COMMENT.findByIdAndUpdate(req.params.commentId, { body: req.body.body });
  res.redirect(`/blog/${comment.createdForBlog._id}`);
}

async function DeleteComment(req, res) {
  const comment = await COMMENT.findById(req.params.commentId).populate('createdForBlog');
  if (!comment) return res.status(404).send("Comment not found");

  const blogId = comment.createdForBlog._id;
  const isCommentOwner = comment.createdBy.toString() === req.user._id.toString();
  const isBlogOwner = comment.createdForBlog.createdBy.toString() === req.user._id.toString();

  if (!isCommentOwner && !isBlogOwner) {
    return res.status(403).send("You are not authorized to delete this comment");
  }

  await COMMENT.findByIdAndDelete(req.params.commentId);
  res.redirect(`/blog/${blogId}`);
}

module.exports = {
  CreateBlog,
  displayBlog,
  AddComment,
  EditBlogForm,
  UpdateBlog,
  DeleteBlog,
  UpdateComment,
  DeleteComment,
};
