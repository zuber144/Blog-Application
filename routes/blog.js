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
const multermiddleware = require("../middleware/multer");
const router = express.Router();

router.post("/", multermiddleware.single("myFile"), CreateBlog);

router.get("/:id", displayBlog);

router.get("/:id/edit", EditBlogForm);

router.post("/:id/update", multermiddleware.single("myFile"), UpdateBlog);

router.post("/:id/delete", DeleteBlog);

router.post("/:id/comments", AddComment);

router.post("/comment/:commentId/update", UpdateComment);

router.post("/comment/:commentId/delete", DeleteComment);

module.exports = router;