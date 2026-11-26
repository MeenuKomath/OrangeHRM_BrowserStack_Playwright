export class Logger {
    private static getTimestamp(): string {
        return new Date().toISOString();
    }

    static info(message: string): void {
        console.log(`[${this.getTimestamp()}] [INFO]  ${message}`);
    }

    static step(stepName: string): void {
        console.log(`\n[${this.getTimestamp()}] [STEP]  === ${stepName} ===`);
    }

    static warn(message: string): void {
        console.warn(`[${this.getTimestamp()}] [WARN]  ${message}`);
    }

    static error(message: string, error?: unknown): void {
        console.error(`[${this.getTimestamp()}] [ERROR] ${message}`, error || '');
    }
}
