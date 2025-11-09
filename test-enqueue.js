// Test script to validate job enqueuing
const enqueue = require("./src/commands/enqueue");

// Test job
const testJob = {
  command: "echo Hello from the queue",
};

// Convert to JSON string and enqueue
const jobString = JSON.stringify(testJob);
console.log("Attempting to enqueue job:", jobString);
enqueue(jobString);
