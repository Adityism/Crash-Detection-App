import { createToken, getTokenDoc } from '../../src/services/tokens';

describe('Token Service', () => {
  it('should create a token and retrieve it', async () => {
    const sessionId = 'test-session';
    const expiresAt = Date.now() + 60000;
    const token = await createToken(sessionId, expiresAt);
    expect(token).toHaveLength(10);
    const doc = await getTokenDoc(token);
    expect(doc).not.toBeNull();
    expect(doc!.sessionId).toBe(sessionId);
    expect(doc!.expiresAt).toBe(expiresAt);
  });

  it('should return null for non-existent token', async () => {
    const doc = await getTokenDoc('nonexistent');
    expect(doc).toBeNull();
  });
});
