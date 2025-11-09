#!/usr/bin/env node

const { program } = require("commander");
const enqueue = require("./src/commands/enqueue");
const startWorker = require("./src/commands/worker");
const stopWorker = require("./src/commands/stop");
const status = require("./src/commands/status");
const listJobs = require("./src/commands/list");
const dlq = require("./src/commands/dlq");
const config = require("./src/commands/config");

program
  .version("1.0.0")
  .description("A CLI for managing a background job queue");

program
  .command("enqueue [job]")
  .description("Add a new job to the queue")
  .action((job) => {
    if (!job && process.stdin.isTTY) {
      console.error("Please provide a job JSON string");
      return;
    }
    if (!job) {
      // Read from stdin
      let data = "";
      process.stdin.on("data", (chunk) => (data += chunk));
      process.stdin.on("end", () => enqueue(data));
    } else {
      enqueue(job);
    }
  });

program
  .command("worker <action>")
  .description("Start or stop worker processes")
  .option("--count <number>", "Number of workers to start", 1)
  .action((action, options) => {
    if (action === "start") {
      startWorker(options.count);
    } else if (action === "stop") {
      stopWorker();
    } else {
      console.error('Invalid worker action. Use "start" or "stop".');
    }
  });

program
  .command("status")
  .description("Show summary of all job states & active workers")
  .action(status);

program
  .command("list")
  .description("List jobs by state")
  .option(
    "--state <state>",
    "Filter jobs by state (pending, processing, completed, failed, dead)",
    "pending"
  )
  .action((options) => listJobs(options.state));

program
  .command("dlq <action>")
  .description("View or retry DLQ jobs")
  .argument("[jobId]", "The ID of the job to retry")
  .action((action, jobId) => {
    if (action === "list") {
      dlq.list();
    } else if (action === "retry") {
      if (!jobId) {
        console.error("Error: Missing job ID for retry.");
        return;
      }
      dlq.retry(jobId);
    } else {
      console.error('Invalid DLQ action. Use "list" or "retry".');
    }
  });

program
  .command("config <action>")
  .description("Manage configuration")
  .argument("<key>", "The configuration key")
  .argument("[value]", "The configuration value")
  .action((action, key, value) => {
    if (action === "set") {
      if (!value) {
        console.error("Error: Missing value for config set.");
        return;
      }
      config.set(key, value);
    } else if (action === "get") {
      config.get(key);
    } else {
      console.error('Invalid config action. Use "set" or "get".');
    }
  });

program.parse(process.argv);
