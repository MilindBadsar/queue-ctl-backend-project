const db = require("../db");

const list = () => {
  const deadJobs = db.get("jobs").filter({ state: "dead" }).value();

  if (deadJobs.length === 0) {
    console.log("No jobs in Dead Letter Queue.");
    return;
  }

  console.log("\nDead Letter Queue:");
  console.log("-".repeat(50));

  deadJobs.forEach((job) => {
    console.log(`ID: ${job.id}`);
    console.log(`Command: ${job.command}`);
    console.log(`Attempts: ${job.attempts}/${job.max_retries}`);
    console.log(`Error: ${job.error || "No error message"}`);
    console.log(`Last Updated: ${job.updated_at}`);
    console.log("-".repeat(50));
  });
};

const retry = (jobId) => {
  const job = db.get("jobs").find({ id: jobId, state: "dead" }).value();

  if (!job) {
    console.error(`No dead job found with ID: ${jobId}`);
    return;
  }

  // Reset the job state and attempts
  db.get("jobs")
    .find({ id: jobId })
    .assign({
      state: "pending",
      attempts: 0,
      updated_at: new Date().toISOString(),
      error: null,
    })
    .write();

  console.log(`Job ${jobId} has been moved back to the pending queue.`);
};

module.exports = {
  list,
  retry,
};
