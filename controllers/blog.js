const BLOG = require("../models/blog");
const COMMENT = require("../models/comments");
const { cloudinary } = require("../middleware/multer");

function isCloudinaryUrl(url) {
  return typeof url === "string" && url.includes("res.cloudinary.com/");
}

function getCloudinaryPublicId(url) {
  if (!isCloudinaryUrl(url)) return null;

  try {
    const pathname = new URL(url).pathname;
    const uploadMarker = "/upload/";
    const markerIndex = pathname.indexOf(uploadMarker);
    if (markerIndex === -1) return null;

    const uploadParts = pathname
      .slice(markerIndex + uploadMarker.length)
      .split("/")
      .filter(Boolean);
    const versionIndex = uploadParts.findIndex((part) => /^v\d+$/.test(part));
    const publicIdParts =
      versionIndex === -1 ? uploadParts : uploadParts.slice(versionIndex + 1);

    if (publicIdParts.length === 0) return null;

    const filename = publicIdParts[publicIdParts.length - 1];
    publicIdParts[publicIdParts.length - 1] = filename.replace(/\.[^/.]+$/, "");
    return decodeURIComponent(publicIdParts.join("/"));
  } catch (error) {
    return null;
  }
}

async function deleteCloudinaryImage(url) {
  const publicId = getCloudinaryPublicId(url);
  if (!publicId) return;

  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
  } catch (error) {
    console.error("Cloudinary image deletion failed");
  }
}

async function deleteCloudinaryImageIfUnused(url) {
  if (!isCloudinaryUrl(url)) return;

  try {
    const inUseCount = await BLOG.countDocuments({ coverImageUrl: url });
    if (inUseCount === 0) {
      await deleteCloudinaryImage(url);
    }
  } catch (error) {
    console.error("Unable to verify whether the Cloudinary image is in use");
  }
}

async function CreateBlog(req, res) {
  const body = req.body;
  if (!req.file || !req.file.path) {
    return res.status(400).send("A valid cover image is required.");
  }

  try {
    await BLOG.create({
      title: body.title,
      body: body.body,
      coverImageUrl: req.file.path,
      createdBy: req.user?._id,
    });
    return res.redirect("/");
  } catch (error) {
    await deleteCloudinaryImage(req.file.path);
    console.error("Blog creation failed");
    return res.status(500).send("Unable to create blog.");
  }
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

  // Replace the cover only after the new Cloudinary upload has succeeded.
  if (req.file) {
    updateData.coverImageUrl = req.file.path;
  }

  const oldCoverImageUrl = blog.coverImageUrl;

  try {
    await BLOG.findByIdAndUpdate(req.params.id, updateData);
  } catch (error) {
    if (req.file) await deleteCloudinaryImage(req.file.path);
    console.error("Blog update failed");
    return res.status(500).send("Unable to update blog.");
  }

  if (req.file) {
    await deleteCloudinaryImageIfUnused(oldCoverImageUrl);
  }
  return res.redirect(`/blog/${req.params.id}`);
}

async function DeleteBlog(req, res) {
  const blog = await BLOG.findById(req.params.id);
  if (!blog) return res.status(404).send("Blog not found");

  // Only the author can delete
  if (blog.createdBy.toString() !== req.user._id.toString()) {
    return res.status(403).send("You are not authorized to delete this blog");
  }

  try {
    await COMMENT.deleteMany({ createdForBlog: blog._id });
    await BLOG.findByIdAndDelete(req.params.id);
  } catch (error) {
    console.error("Blog deletion failed");
    return res.status(500).send("Unable to delete blog.");
  }

  await deleteCloudinaryImageIfUnused(blog.coverImageUrl);
  return res.redirect("/");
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
