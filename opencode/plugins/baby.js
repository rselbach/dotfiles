// Managed by Baby — https://rselbach.com/baby/
import { spawn } from "node:child_process";

const BABY_HELPER = "/Applications/Baby.app/Contents/Helpers/baby";

function notifyBaby(action, sessionID) {
  try {
    const child = spawn(
      BABY_HELPER,
      ["hook", action, "--agent", "opencode", "--pid", String(process.pid)],
      { stdio: ["pipe", "ignore", "ignore"] },
    );
    child.on("error", () => {});
    if (child.stdin) {
      child.stdin.on("error", () => {});
      child.stdin.end(JSON.stringify(sessionID ? { session_id: sessionID } : {}));
    }
    child.unref();
  } catch {}
}

export const BabyPlugin = async () => ({
  event: async ({ event }) => {
    const props = event?.properties ?? event?.data ?? {};
    const sessionID = props.sessionID ?? props.sessionId ?? props.info?.id ?? "";
    switch (event?.type) {
      case "session.status": {
        const kind = props.status?.type;
        if (kind === "busy" || kind === "retry") {
          notifyBaby("hold", sessionID);
        } else if (kind === "idle") {
          notifyBaby("release", sessionID);
        }
        break;
      }
      case "session.idle":
      case "session.error":
      case "session.deleted":
        notifyBaby("release", sessionID);
        break;
    }
  },
});

export default BabyPlugin;