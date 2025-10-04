import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: Number(__ENV.VUS || 10),
  duration: __ENV.DURATION || '1m',
};

export default function () {
  const base = __ENV.API_BASE || 'http://localhost:8080/api';
  const token = __ENV.TOKEN || '';
  const res = http.get(`${base}/session/validate?token=${token}`);
  check(res, {
    'status is 200 or 401': r => r.status === 200 || r.status === 401,
  });
  sleep(0.5);
}

