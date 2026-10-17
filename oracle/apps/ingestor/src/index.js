import { startSlotPipeline } from "./pipelines/slotPipeline";
import { startTransactionPipeline } from "./pipelines/transactionPipeline";
import { ProviderManager } from "./providers/ProviderManager";
import { eventBus } from "./engine/EventBus";
async function main() {
    console.log("Oracle Ingestor Starting...");
    eventBus.on("launch", event => {
        console.log("📣 New launch event detected:", event);
    });
    const providerManager = new ProviderManager();
    const provider = providerManager.getProvider();
    console.log(`Using Provider: ${provider.name}`);
    const connection = provider.getConnection();
    console.log("Connected to Solana");
    startSlotPipeline(connection);
    startTransactionPipeline(connection);
    console.log("Listening for new slots...");
}
main().catch(console.error);
