import { logger } from "@buyuldawevv/logger";
import { broker, sc } from "../client.js";

export const subscribe = <T>(
  subject: string,
  callback: (data: T) => void | Promise<void>
): void => {
  void (async () => {
    const subscription = broker.subscribe(subject);

    for await (const message of subscription) {
      try {
        const data = JSON.parse(sc.decode(message.data)) as T;

        await callback(data);
      } catch (error) {
        logger({
          message: `NATS subscription error [${subject}]: ${String(error)}`,
          type: "error",
        });
      }
    }
  })();
};