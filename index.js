require("dotenv").config();

const express = require("express");
const path = require("path");
const connectMongo = require("./connection");
const StaticRouter = require("./routes/static");
const UserRouter = require("./routes/users");
const BlogRouter = require("./routes/blog");
const CookieParser = require("cookie-parser");
const { CheckAuthentication, AuthforEjs } = require("./middleware/user");

const app = express();
connectMongo(process.env.MONGODB_URI);

app.use(CookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Serve public folder — absolute path so it always works
const publicPath = path.resolve(__dirname, "public");
console.log("Serving static files from:", publicPath);
app.use(express.static(publicPath));

app.use(AuthforEjs);

app.use("/", StaticRouter);
app.use("/user", UserRouter);
app.use("/blog", CheckAuthentication, BlogRouter);

app.set("view engine", "ejs");
app.set("views", path.resolve(__dirname, "views"));

const PORT = process.env.PORT || 8000;

app.listen(PORT, "0.0.0.0", () => {
  console.log("Server started at", PORT);
});
