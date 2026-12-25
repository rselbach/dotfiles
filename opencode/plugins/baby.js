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

function handleEvent(event, active) {
  const props = event?.data ?? event?.properties ?? {};
  const sessionID = props.sessionID ?? props.sessionId ?? props.info?.id ?? "";
  switch (event?.type) {
    case "session.status": {
      const kind = props.status?.type;
      if (kind === "busy" || kind === "retry") {
        active.add(sessionID);
        notifyBaby("hold", sessionID);
      } else if (kind === "idle") {
        active.delete(sessionID);
        notifyBaby("release", sessionID);
      }
      break;
    }
    case "session.execution.started":
      active.add(sessionID);
      notifyBaby("hold", sessionID);
      break;
    case "session.execution.succeeded":
    case "session.execution.failed":
    case "session.execution.interrupted":
    case "session.idle":
    case "session.error":
    case "session.deleted":
    case "session.archived":
      active.delete(sessionID);
      notifyBaby("release", sessionID);
      break;
  }
}

function releaseAll(active) {
  for (const sessionID of active) {
    notifyBaby("release", sessionID);
  }
  active.clear();
}

const server = async () => {
  const active = new Set();
  return {
    event: async ({ event }) => {
      handleEvent(event, active);
    },
    dispose: async () => {
      releaseAll(active);
    },
  };
};

const setup = (ctx) => {
  if (typeof ctx?.event?.subscribe !== "function") return;
  const active = new Set();
  const abort = new AbortController();
  void (async () => {
    try {
      for await (const event of ctx.event.subscribe({ signal: abort.signal })) {
        handleEvent(event, active);
      }
    } catch {}
  })();
  return () => {
    abort.abort();
    releaseAll(active);
  };
};

export const BabyPlugin = server;

export default { id: "baby", server, setup };