const express = require("express");
const {
  CreateBlog,
  displayBlog,
  AddComment,
  EditBlogForm,
  UpdateBlog,
  DeleteBlog,
  UpdateComment,
  DeleteComment,
} = require("../controllers/blog");
const { uploadImage } = require("../middleware/multer");
const router = express.Router();

router.post("/", uploadImage, CreateBlog);

router.get("/:id", displayBlog);

router.get("/:id/edit", EditBlogForm);

router.post("/:id/update", uploadImage, UpdateBlog);

router.post("/:id/delete", DeleteBlog);

router.post("/:id/comments", AddComment);

router.post("/comment/:commentId/update", UpdateComment);

router.post("/comment/:commentId/delete", DeleteComment);

module.exports = router;