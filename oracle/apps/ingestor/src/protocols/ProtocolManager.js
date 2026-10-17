import { eventBus } from "../engine/EventBus";
import { persistLaunch } from "../engine/LaunchStore";
import { notifyLaunch } from "../engine/Notifier";
import { trackLaunch } from "../engine/Tracker";
export class ProtocolManager {
    adapters;
    constructor(adapters) {
        this.adapters = adapters;
    }
    async process(summary, connection) {
        const events = [];
        for (const adapter of this.adapters) {
            if (!adapter.supports(summary)) {
                continue;
            }
            console.log(`${adapter.name} matched`);
            const event = await adapter.parse(summary, connection);
            if (event) {
                events.push(event);
                eventBus.emit("launch", event);
                persistLaunch(event);
                // fire-and-forget notification
                notifyLaunch(event).catch(e => console.error("notifyLaunch error", e));
                // start lightweight tracking (poll mint/account info)
                try {
                    // `connection` is passed into process and available here
                    // fire-and-forget
                    // eslint-disable-next-line @typescript-eslint/no-floating-promises
                    trackLaunch(event, connection).catch((e) => console.error("trackLaunch error", e));
                }
                catch (e) {
                    console.error("trackLaunch invocation failed", e);
                }
            }
        }
        return events;
    }
}
