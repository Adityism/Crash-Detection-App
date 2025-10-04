import { RtcTokenBuilder, RtcRole } from 'agora-token';

const AGORA_APP_ID = process.env.AGORA_APP_ID!;
const AGORA_APP_CERT = process.env.AGORA_APP_CERT!;
const TOKEN_TTL = 300; // 5 minutes

export function mintAgoraToken(sessionId: string) {
  const channel = `session:${sessionId}`;
  const uid = 0; // 0 = let Agora assign
  const role = RtcRole.PUBLISHER;
  const expireTs = Math.floor(Date.now() / 1000) + TOKEN_TTL;
  const token = RtcTokenBuilder.buildTokenWithUid(
    AGORA_APP_ID,
    AGORA_APP_CERT,
    channel,
    uid,
    role,
    expireTs,
    expireTs
  );
  return { token, channel };
}
