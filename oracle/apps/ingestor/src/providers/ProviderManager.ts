import { BaseProvider } from "./BaseProvider";
import { ChainstackProvider } from "./ChainstackProvider";
import { PublicRpcProvider } from "./PublicRpcProvider";
import { QuickNodeProvider } from "./QuicknodeProvider";
import { env } from "../config/env";

export class ProviderManager {
  private readonly providers = {
    quicknode: new QuickNodeProvider(),
    chainstack: new ChainstackProvider(),
    public: new PublicRpcProvider(),
  };

  getProvider(): BaseProvider {
    return this.providers[
      env.primaryProvider as keyof typeof this.providers
    ];
  }
}