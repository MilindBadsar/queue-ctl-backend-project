const pm2 = require("pm2");
const path = require("path");

const workerScript = path.join(__dirname, "../utils/worker-process.js");

module.exports = (count) => {
  pm2.connect((err) => {
    if (err) {
      console.error(err);
      process.exit(2);
    }

    pm2.start(
      {
        script: workerScript,
        instances: count,
        name: "queue-worker",
        exec_mode: "fork",
      },
      (err, apps) => {
        if (err) {
          console.error(err);
          pm2.disconnect();
          return;
        }

        console.log(`${count} worker(s) started successfully.`);
        pm2.disconnect();
      }
    );
  });
};
