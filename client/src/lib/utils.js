export { cn } from "cn"

/**
 * Returns a time-appropriate greeting ("Good morning", "Good afternoon", or "Good evening")
 * based on Indian Standard Time (IST, UTC+5:30).
 */
export function getIstGreeting(date = new Date()) {
  const utcMinutes = date.getUTCHours() * 60 + date.getUTCMinutes();
  const istMinutes = (utcMinutes + 330) % 1440; // IST is fixed at UTC+05:30
  const istHour = Math.floor(istMinutes / 60);

  if (istHour >= 5 && istHour < 12) return 'Good morning';
  if (istHour >= 12 && istHour < 17) return 'Good afternoon';
  return 'Good evening';
}

/**
 * Safely parses a fetch Response as JSON, giving a clear error when the API proxy
 * returns an empty/non-JSON response (such as when the Express server isn't running).
 */
export async function readJsonResponse(res) {
  const text = await res.text();
  if (!text || !text.trim()) {
    throw new Error(
      `Cannot reach the CluedUp backend server (HTTP ${res.status || 503}). Make sure the backend is running on port 5000 ("npm run server" or "npm run dev").`
    );
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(
      res.ok
        ? 'Received an invalid response from the server.'
        : `Server error (HTTP ${res.status}): ${text.slice(0, 120)}`
    );
  }
}

export async function fetchJson(url, options) {
  const res = await fetch(url, options);
  const data = await readJsonResponse(res);
  return { res, data };
}
