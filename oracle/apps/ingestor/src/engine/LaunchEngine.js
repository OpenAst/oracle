export class LaunchEngine {
    connection;
    sources;
    constructor(connection, sources) {
        this.connection = connection;
        this.sources = sources;
    }
    async start() {
        console.log("Starting Launch Engine");
        for (const source of this.sources) {
            console.log(`Loading source: ${source.name}`);
            await source.start(this.connection);
        }
        console.log("Launch Engine Ready");
    }
}
