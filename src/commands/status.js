const db = require("../db");
const pm2 = require("pm2");

module.exports = () => {
  // Get job statistics
  const jobs = db.get("jobs").value();
  const stats = jobs.reduce((acc, job) => {
    acc[job.state] = (acc[job.state] || 0) + 1;
    return acc;
  }, {});

  console.log("\nJob Statistics:");
  console.log("--------------");
  ["pending", "processing", "completed", "failed", "dead"].forEach((state) => {
    console.log(`${state}: ${stats[state] || 0}`);
  });

  // Get worker information
  pm2.connect((err) => {
    if (err) {
      console.error("Error connecting to PM2:", err);
      process.exit(2);
    }

    pm2.list((err, list) => {
      pm2.disconnect();
      if (err) {
        console.error("Error getting worker status:", err);
        return;
      }

      const workers = list.filter((proc) => proc.name === "queue-worker");
      console.log("\nWorker Status:");
      console.log("--------------");
      console.log(`Active workers: ${workers.length}`);
      workers.forEach((worker, index) => {
        console.log(`Worker ${index + 1}: ${worker.pm2_env.status}`);
      });
    });
  });
};
