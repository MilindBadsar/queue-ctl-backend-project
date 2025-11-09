const pm2 = require("pm2");

module.exports = () => {
  pm2.connect((err) => {
    if (err) {
      console.error(err);
      process.exit(2);
    }

    pm2.stop("queue-worker", (err, apps) => {
      pm2.disconnect();
      if (err) {
        console.error(err);
        return;
      }
      console.log("Worker(s) stopped successfully.");
    });
  });
};
