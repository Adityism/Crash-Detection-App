// Mock Agora publisher for demo/testing
// Usage: node demo/publish-agora-mock.js <sessionId>
require('dotenv').config({ path: './backend/.env' });
const AgoraRTM = require('agora-rtm');
const axios = require('axios');

const sessionId = process.argv[2];

if (!sessionId) {
  console.error('Usage: node demo/publish-agora-mock.js <sessionId>');
  process.exit(1);
}

const appId = process.env.AGORA_APP_ID;
if (!appId) {
  console.error('AGORA_APP_ID not found in environment variables. Make sure to set it in backend/.env');
  process.exit(1);
}

const API_BASE_URL = 'http://localhost:8080/api';

async function getAgoraToken(sessionId) {
  try {
    const res = await axios.get(`${API_BASE_URL}/agora/token?sessionId=${sessionId}`);
    return res.data;
  } catch (error) {
    console.error('Failed to get Agora token:', error.response ? error.response.data : error.message);
    process.exit(1);
  }
}

async function main() {
  console.log(`Fetching Agora token for session: ${sessionId}`);
  const { token, channel } = await getAgoraToken(sessionId);
  console.log('Token and channel received.');

  // Use a random userId for the mock publisher
  const userId = String(Math.floor(Math.random() * 1e9));
  const client = new AgoraRTM(appId, userId);

  await client.login({ token });
  console.log('Logged in to Agora RTM.');

  const rtmChannel = client.createChannel(channel);
  await rtmChannel.join();
  console.log(`Joined channel: ${channel}`);

  console.log('Starting to publish mock location points...');
  let lat = 12.9716; // Starting latitude (Bangalore)
  let lng = 77.5946; // Starting longitude (Bangalore)
  setInterval(() => {
    lat += 0.0005;
    lng += 0.0005;
    const ts = Date.now();
    const msg = JSON.stringify({ lat, lng, ts });
    rtmChannel.sendMessage({ text: msg }).then(() => {
      console.log('Sent:', msg);
    }).catch(err => {
      console.error('Failed to send message:', err);
    });
  }, 5000); // Send a message every 5 seconds

  process.on('SIGINT', async () => {
    console.log('Leaving channel and logging out...');
    await rtmChannel.leave();
    await client.logout();
    console.log('Exited cleanly.');
    process.exit(0);
  });
}

main().catch(err => {
  console.error('An error occurred:', err);
  process.exit(1);
});
