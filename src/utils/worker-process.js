const db = require("../db");
const { exec } = require("child_process");

const processJob = async () => {
  // Find a pending job and lock it
  const job = db.get("jobs").find({ state: "pending" }).value();

  if (!job) {
    // If no pending jobs, wait a bit before checking again
    setTimeout(processJob, 2000);
    return;
  }

  // Mark the job as processing
  db.get("jobs")
    .find({ id: job.id })
    .assign({ state: "processing", updated_at: new Date().toISOString() })
    .write();

  console.log(`Processing job ${job.id}: ${job.command}`);

  exec(job.command, (error, stdout, stderr) => {
    if (error) {
      // Job failed
      console.error(`Job ${job.id} failed. Attempt ${job.attempts + 1}`);
      const currentAttempts = job.attempts + 1;
      const maxRetries = db.get("config.max-retries").value();

      if (currentAttempts >= maxRetries) {
        // Move to Dead Letter Queue
        db.get("jobs")
          .find({ id: job.id })
          .assign({
            state: "dead",
            updated_at: new Date().toISOString(),
            error: stderr || error.message,
          })
          .write();
        console.log(
          `Job ${job.id} moved to DLQ after ${maxRetries} failed attempts.`
        );
      } else {
        // Retry with exponential backoff
        const backoffBase = db.get("config.backoff-base").value();
        const delay = Math.pow(backoffBase, currentAttempts) * 1000; // in ms

        db.get("jobs")
          .find({ id: job.id })
          .assign({
            state: "failed",
            attempts: currentAttempts,
            updated_at: new Date().toISOString(),
          })
          .write();

        console.log(`Retrying job ${job.id} in ${delay / 1000} seconds...`);

        setTimeout(() => {
          db.get("jobs")
            .find({ id: job.id })
            .assign({ state: "pending", updated_at: new Date().toISOString() })
            .write();
        }, delay);
      }
    } else {
      // Job completed successfully
      db.get("jobs")
        .find({ id: job.id })
        .assign({
          state: "completed",
          updated_at: new Date().toISOString(),
          output: stdout,
        })
        .write();
      console.log(`Job ${job.id} completed successfully.`);
    }

    // Immediately look for the next job
    processJob();
  });
};

// Start the first job processing cycle
processJob();
