const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/auth");
const jobsRoutes = require("./routes/jobs");
const resumeRoutes = require("./routes/resume");
const interviewsRoutes = require("./routes/interviews");

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobsRoutes);
app.use("/api/resume", resumeRoutes);
app.use("/api/interviews", interviewsRoutes);

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
