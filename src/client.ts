import { logger } from "@buyuldawevv/logger";
import { connect, StringCodec, type NatsConnection } from "nats";

let ncx: NatsConnection;
let status: "success" | "failed" | "connecting" = "connecting";

const connector = async (): Promise<void> => {
    try {
        ncx = await connect({
            servers: "nats://localhost:4222",
            maxReconnectAttempts: -1,
            reconnectTimeWait: 2000,
        });
        status = "success"

        ncx.status

        logger({
            message: `NATS connected: ${ncx.getServer()}`,
            type: "success",
        });
    } catch (error) {
        status = "failed"

        logger({
            message: `NATS error: ${error}`,
            type: "error",
        });

        throw error;
    }
};

export const getBrokerStatus = (): void => {
    void (async () => {
        for await (const event of ncx.status()) {
            logger({
                message: `NATS ${event.type}: ${event.data ?? "No error details"}`,
                type: event.type === "error" || event.type === "disconnect"
                    ? "error"
                    : "success",
            });
        }
    })();
};



export const broker = await connector().then(() => ncx);

export const sc = StringCodec();
