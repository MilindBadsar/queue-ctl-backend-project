const db = require("../db");
const crypto = require("crypto");

const generateId = () => crypto.randomUUID();

module.exports = (job) => {
  console.log("Received job input:", job);
  try {
    let jobData;
    if (typeof job === "string") {
      // Clean up the input string
      job = job.trim();
      if (job.startsWith('"') && job.endsWith('"')) {
        job = job.slice(1, -1);
      }
      jobData = JSON.parse(job);
    } else if (typeof job === "object") {
      jobData = job;
    } else {
      throw new Error("Job must be a JSON string or object");
    }

    if (!jobData.command) {
      console.error("Error: Job command is required.");
      return;
    }

    const newJob = {
      id: jobData.id || generateId(),
      command: jobData.command,
      state: "pending",
      attempts: 0,
      max_retries: db.get("config.max-retries").value() || 3,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    db.get("jobs").push(newJob).write();
    console.log(`Job enqueued with ID: ${newJob.id}`);
  } catch (error) {
    console.error(
      "Error parsing job data. Please provide a valid JSON string."
    );
  }
};
