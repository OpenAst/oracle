import { env } from "../config/env";
import { LaunchEvent } from "../types/LaunchEvent";

export async function notifyLaunch(event: LaunchEvent): Promise<void> {
  const url = env.webhook;
  if (!url) return;

  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: 'launch', payload: event }),
    });
    console.log("Notifier: POSTed launch to webhook");
  } catch (e) {
    console.error("Notifier: failed to POST launch:", e);
  }
}

export async function notifyAlert(alert: any): Promise<void> {
  const url = env.webhook;
  if (!url) return;
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: 'alert', payload: alert }),
    });
    console.log("Notifier: POSTed alert to webhook");
  } catch (e) {
    console.error("Notifier: failed to POST alert:", e);
  }
}

export default notifyLaunch;
