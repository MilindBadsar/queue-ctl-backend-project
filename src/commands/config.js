const db = require("../db");

const set = (key, value) => {
  // Validate configuration keys
  if (!["max-retries", "backoff-base"].includes(key)) {
    console.error(
      "Invalid configuration key. Supported keys: max-retries, backoff-base"
    );
    return;
  }

  // Validate and convert value to number
  const numValue = Number(value);
  if (isNaN(numValue)) {
    console.error("Configuration value must be a number");
    return;
  }

  db.get("config").set(key, numValue).write();

  console.log(`Configuration ${key} set to ${numValue}`);
};

const get = (key) => {
  if (!["max-retries", "backoff-base"].includes(key)) {
    console.error(
      "Invalid configuration key. Supported keys: max-retries, backoff-base"
    );
    return;
  }

  const value = db.get(`config.${key}`).value();
  console.log(`${key}: ${value}`);
};

module.exports = {
  set,
  get,
};
