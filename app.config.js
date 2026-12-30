const app = require('./app.json').expo;

module.exports = {
  ...app,
  experiments: {
    ...app.experiments,
    ...(process.env.EXPO_BASE_URL ? { baseUrl: process.env.EXPO_BASE_URL } : {}),
  },
};
