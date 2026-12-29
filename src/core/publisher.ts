import { broker, sc } from "../client.js";

export const publish = <T>(
  subject: string,
  data: T
): void => {
  broker.publish(
    subject,
    sc.encode(JSON.stringify(data))
  );
};