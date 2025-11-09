const db = require("../db");

module.exports = (state) => {
  const jobs = db
    .get("jobs")
    .filter((job) => (state ? job.state === state : true))
    .value();

  if (jobs.length === 0) {
    console.log(`No jobs found${state ? ` in ${state} state` : ""}.`);
    return;
  }

  console.log(`\nJobs${state ? ` in ${state} state` : ""}:`);
  console.log("-".repeat(50));

  jobs.forEach((job) => {
    console.log(`ID: ${job.id}`);
    console.log(`Command: ${job.command}`);
    console.log(`State: ${job.state}`);
    console.log(`Attempts: ${job.attempts}/${job.max_retries}`);
    console.log(`Created: ${job.created_at}`);
    console.log(`Updated: ${job.updated_at}`);
    if (job.error) console.log(`Error: ${job.error}`);
    if (job.output) console.log(`Output: ${job.output}`);
    console.log("-".repeat(50));
  });
};
