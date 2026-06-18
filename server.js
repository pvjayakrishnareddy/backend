const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path");
const connectDB = require("./config/db");


dotenv.config();


connectDB();

const app = express();


app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/uploads", express.static(path.join(__dirname, "/uploads")));


app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/recipes", require("./routes/recipeRoutes"));


app.get("/", (req, res) => {
  res.json({
    message: "Welcome to Recipe Management API",
    endpoints: {
      auth: {
        register: "POST /api/auth/register",
        login: "POST /api/auth/login",
        profile: "GET /api/auth/profile",
      },
      recipes: {
        getAll: "GET /api/recipes",
        getOne: "GET /api/recipes/:id",
        create: "POST /api/recipes",
        update: "PUT /api/recipes/:id",
        delete: "DELETE /api/recipes/:id",
        searchMealDB: "GET /api/recipes/search/mealdb?q=query",
        importMealDB: "POST /api/recipes/import/:mealDbId",
        categories: "GET /api/recipes/categories/mealdb",
      },
    },
  });
});


app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: err.message || "Something went wrong!" });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
