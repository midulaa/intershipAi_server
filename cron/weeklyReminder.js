const cron = require('node-cron');

// Run every Monday at 9:00 AM
cron.schedule('0 9 * * 1', () => {
  console.log('Weekly reminder: Time to check intern progress and goals!');
  console.log('Date:', new Date().toLocaleString());
}, {
  scheduled: true,
  timezone: "America/New_York"
});

// For testing - runs every minute (uncomment for testing)
// cron.schedule('* * * * *', () => {
//   console.log('Weekly reminder (test): Time to check intern progress and goals!');
//   console.log('Date:', new Date().toLocaleString());
// });

console.log('Weekly reminder cron job initialized - runs every Monday at 9:00 AM');