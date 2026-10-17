import { ChainstackProvider } from "./ChainstackProvider";
import { PublicRpcProvider } from "./PublicRpcProvider";
import { QuickNodeProvider } from "./QuicknodeProvider";
import { env } from "../config/env";
export class ProviderManager {
    providers = {
        quicknode: new QuickNodeProvider(),
        chainstack: new ChainstackProvider(),
        public: new PublicRpcProvider(),
    };
    getProvider() {
        return this.providers[env.primaryProvider];
    }
}
