import AgoraRTM from 'agora-rtm-sdk';
import { getAgoraToken } from './api';

class AgoraClient {
  private client: any;
  private channel: any;
  private reconnectAttempts: number;

  constructor() {
    this.client = null;
    this.channel = null;
    this.reconnectAttempts = 0;
  }

  async join(appId: string, sessionId: string, onMessage: (message: any) => void) {
    const { token, channel } = await getAgoraToken(sessionId);

  const { RTM } = AgoraRTM;
  // Use a random userId for demo; in production, use a real user identifier
  const userId = String(Math.floor(Math.random() * 1e9));
  this.client = new RTM(appId, userId);

    await this.client.login({ token });

    this.channel = this.client.createChannel(channel);
    await this.channel.join();

    this.channel.on('ChannelMessage', (message: any, memberId: string) => {
      onMessage(JSON.parse(message.text));
    });

    const handleDisconnect = async () => {
      try {
        this.reconnectAttempts += 1;
        const base = 1000;
        const max = 10000;
        const jitter = Math.random() * 300;
        const backoff = Math.min(max, base * 2 ** this.reconnectAttempts) + jitter;
        await new Promise(res => setTimeout(res, backoff));
        await this.leave();
        await this.join(appId, sessionId, onMessage);
      } catch (_e) {
        // swallow and let next disconnect attempt retry
      }
    };

    this.client.on('ConnectionStateChanged', (state: string, reason: string) => {
      if (state === 'DISCONNECTED' || state === 'ABORTED') {
        handleDisconnect();
      } else if (state === 'CONNECTED') {
        this.reconnectAttempts = 0;
      }
    });
  }

  async leave() {
    if (this.channel) {
      await this.channel.leave();
    }
    if (this.client) {
      await this.client.logout();
    }
  }
}

export default new AgoraClient();
