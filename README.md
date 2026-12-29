# @buyuldawevv/nats-client

<p align="center">
  <strong>A lightweight and type-safe NATS client for JavaScript and TypeScript.</strong>
</p>

<p align="center">
  Simplify message publishing, subscribing, and connection monitoring with a clean and developer-friendly API.
</p>

[![npm version](https://img.shields.io/npm/v/@buyuldawevv/nats-client?color=green&logo=npm&logoColor=white)](https://www.npmjs.com/package/@buyuldawevv/nats-client)
[![npm downloads](https://img.shields.io/npm/dm/@buyuldawevv/nats-client?color=green&logo=npm&logoColor=white)](https://www.npmjs.com/package/@buyuldawevv/nats-client)
[![License](https://img.shields.io/npm/l/@buyuldawevv/nats-client?color=green)](LICENSE)
[![GitHub](https://img.shields.io/badge/GitHub-Profile-4a95f7?logo=github&logoColor=white)](https://github.com/buyuldawev)

---

## Features

- **Simple API** — Easy-to-use `publish()` and `subscribe()` functions.
- **Type Safety** — Generic TypeScript support for message payloads.
- **Automatic Reconnection** — Automatically reconnects when the NATS connection is interrupted.
- **Connection Monitoring** — Monitor NATS connection lifecycle events in real time.
- **JSON Serialization** — Automatic JSON encoding and decoding.
- **Async Message Handling** — Supports synchronous and asynchronous subscription callbacks.
- **Error Handling** — Handles JSON parsing and subscription callback errors.
- **String Codec** — Provides access to the official NATS string codec.
- **Lightweight** — A simple abstraction over the official NATS client.
- **TypeScript Support** — Built-in TypeScript type declarations.

## Installation

Using pnpm:

```bash
pnpm add @buyuldawevv/nats-client
```

Using npm:

```bash
npm install @buyuldawevv/nats-client
```

Using yarn:

```bash
yarn add @buyuldawevv/nats-client
```

## Requirements

- Node.js with ES module and top-level await support.
- NATS Server.
- TypeScript 5+ (optional).

## NATS Server Setup

Before using the package, make sure a NATS server is running.

Start a local NATS server using Docker:

```bash
docker run -d \
  --name nats \
  -p 4222:4222 \
  nats:latest
```

Default connection address:

```text
nats://localhost:4222
```

**Connection configuration**

The current implementation connects automatically using the following configuration:

```typescript
{
  servers: "nats://localhost:4222",
  maxReconnectAttempts: -1,
  reconnectTimeWait: 2000
}
```

| Option | Value | Description |
|---|---|---|
| `servers` | `nats://localhost:4222` | NATS server address |
| `maxReconnectAttempts` | `-1` | Unlimited reconnection attempts |
| `reconnectTimeWait` | `2000` | Reconnection delay in milliseconds |

The connection is established automatically when the package is imported.

**Important:** The current version uses a predefined server address. Custom connection configuration is not yet exposed through the package API.

## Quick Start

### 1. Import the Client

```typescript
import {
  broker,
  publish,
  subscribe,
  getBrokerStatus,
  sc
} from "@buyuldawevv/nats-client";

console.log("Connected to:", broker.getServer());
```

The package automatically establishes a NATS connection during module initialization.

### 2. Publish Messages

Publish JSON-serializable data to a NATS subject.

```typescript
import { publish } from "@buyuldawevv/nats-client";

interface UserRegistered {
  userId: string;
  email: string;
}

publish<UserRegistered>("user.registered", {
  userId: "user_123",
  email: "user@example.com",
});
```

The payload is automatically serialized into JSON and encoded before being published.

### 3. Subscribe to Messages

Subscribe to a NATS subject and process incoming messages.

```typescript
import { subscribe } from "@buyuldawevv/nats-client";

interface UserRegistered {
  userId: string;
  email: string;
}

subscribe<UserRegistered>(
  "user.registered",
  async (data) => {
    console.log("User registered:", data);

    // Handle your business logic here
  }
);
```

Incoming messages are automatically decoded and parsed from JSON.

The callback supports both synchronous and asynchronous execution.

### 4. Monitor Connection Status

Monitor NATS connection lifecycle events using `getBrokerStatus()`.

```typescript
import { getBrokerStatus } from "@buyuldawevv/nats-client";

// Start connection status monitoring
getBrokerStatus();
```

This function starts an asynchronous background listener that continuously monitors events emitted by the NATS connection.

**Supported Events**

| Event | Description |
|---|---|
| `disconnect` | The client has disconnected from the NATS server. |
| `reconnect` | The client has successfully reconnected to a NATS server. |
| `error` | An asynchronous NATS error has occurred. |
| `update` | The NATS cluster configuration has been updated. |
| `ldm` | The connected server has entered Lame Duck Mode. |

**Example Output**

```text
[INFO] NATS connected: localhost:4222
[SUCCESS] NATS reconnect: localhost:4222
[ERROR] NATS disconnect: No error details
[SUCCESS] NATS reconnect: localhost:4222
```

The actual output depends on the events emitted by the NATS server and the logger configuration.

**How It Works**

- Listens to the NATS connection's asynchronous status event stream.
- Detects connection interruptions.
- Reports successful reconnections.
- Captures asynchronous connection errors.
- Logs event information using `@buyuldawevv/logger`.

**Important notes:**

- `getBrokerStatus()` returns `void`.
- It does not return the current connection status.
- It starts a background asynchronous listener.
- Calling it more than once creates multiple event listeners.
- The listener runs until the connection's status stream ends.

### 5. String Codec

The package also exposes the official NATS `StringCodec` instance.

```typescript
import { sc } from "@buyuldawevv/nats-client";

const encoded = sc.encode("Hello NATS");

const decoded = sc.decode(encoded);

console.log(decoded);
```

**Output:**

```text
Hello NATS
```

The codec converts strings into `Uint8Array` values and decodes them back into strings.

## API Reference

### 1. `publish<T>(subject, data)`

Publishes a JSON-serializable payload to a NATS subject.

```typescript
publish("order.created", {
  orderId: "order_123",
  amount: 250000,
});
```

**Parameters**

| Parameter | Type | Description |
|---|---|---|
| `subject` | `string` | Target NATS subject |
| `data` | `T` | Message payload |

**Return type:** `void`

**Behavior:**

- Serializes the payload using `JSON.stringify()`.
- Encodes the serialized JSON using `StringCodec`.
- Publishes the encoded message through the active NATS connection.

### 2. `subscribe<T>(subject, callback)`

Subscribes to a NATS subject and processes incoming messages.

```typescript
subscribe<{ orderId: string }>(
  "order.created",
  async (data) => {
    console.log("New order:", data.orderId);
  }
);
```

**Parameters**

| Parameter | Type | Description |
|---|---|---|
| `subject` | `string` | Subject to subscribe to |
| `callback` | `(data: T) => void \| Promise<void>` | Message handler |

**Return type:** `void`

**Behavior:**

- Creates a NATS subscription.
- Listens for incoming messages asynchronously.
- Decodes message data using `StringCodec`.
- Parses JSON into the specified generic type.
- Awaits the callback before processing the next message in that subscription.
- Logs JSON parsing and callback errors using the configured logger.

**Important:** The generic type `T` provides compile-time TypeScript typing. It does not perform runtime payload validation.

The current implementation does not expose the underlying subscription object or an unsubscribe method.

### 3. `broker`

Provides access to the active NATS connection instance.

```typescript
import { broker } from "@buyuldawevv/nats-client";

console.log("NATS Server:", broker.getServer());

console.log("Connection closed:", broker.isClosed());
```

The exported object is the original `NatsConnection` instance from the official NATS client.

It provides access to the underlying NATS connection API.

### 4. `getBrokerStatus()`

Starts monitoring NATS connection status events.

```typescript
import { getBrokerStatus } from "@buyuldawevv/nats-client";

getBrokerStatus();
```

**Return type:** `void`

The function uses `broker.status()` internally and processes events through an asynchronous iterator.

### 5. `sc`

Provides the shared NATS string codec instance.

```typescript
import { sc } from "@buyuldawevv/nats-client";

const message = sc.encode("Hello World");

console.log(sc.decode(message));
```

**Type:** `Codec<string>`

## Usage Examples

### User Registration Event

**Auth Service — Publisher**

```typescript
import { publish } from "@buyuldawevv/nats-client";

publish("user.registered", {
  userId: "user_123",
  email: "user@example.com",
  registeredAt: new Date().toISOString(),
});
```

**Notification Service — Subscriber**

```typescript
import { subscribe } from "@buyuldawevv/nats-client";

interface UserRegistered {
  userId: string;
  email: string;
  registeredAt: string;
}

subscribe<UserRegistered>(
  "user.registered",
  async (data) => {
    console.log(`Sending notification to ${data.email}`);
  }
);
```

### Order Processing

**Order Service — Publisher**

```typescript
import { publish } from "@buyuldawevv/nats-client";

publish("order.created", {
  orderId: "order_123",
  customerId: "user_123",
  total: 250000,
});
```

**Product Service — Subscriber**

```typescript
import { subscribe } from "@buyuldawevv/nats-client";

interface OrderCreated {
  orderId: string;
  customerId: string;
  total: number;
}

subscribe<OrderCreated>(
  "order.created",
  async (order) => {
    console.log("Processing order:", order.orderId);
  }
);
```

## Error Handling

The package includes basic error handling for message subscriptions.

```typescript
subscribe<{ email: string }>(
  "user.registered",
  async (data) => {
    if (!data.email) {
      throw new Error("Email is required");
    }

    console.log("Processing:", data.email);
  }
);
```

Errors occurring during JSON decoding, parsing, or callback execution are caught and logged.

Example log:

```text
NATS subscription error [user.registered]: Email is required
```

**Important:** Subscription errors are logged, but the package does not currently implement automatic message retries, dead-letter queues, or runtime schema validation.

## Security & Reliability

- Uses the official NATS client for broker communication.
- Supports unlimited automatic reconnection attempts.
- Uses configurable reconnection delay internally.
- Uses JSON serialization for structured messages.
- Handles subscription processing errors.
- Supports asynchronous message handlers.

**Important security and reliability notes:**

- The default connection uses an unencrypted local NATS address.
- Configure authentication and TLS before using a production NATS deployment.
- TypeScript types do not validate incoming messages at runtime.
- NATS Core messaging does not provide persistent message storage.
- Published messages are not automatically acknowledged by this wrapper.
- The package does not currently provide JetStream functionality.
- Message delivery guarantees depend on the underlying NATS messaging system.

## Dependencies

This package uses the following dependencies:

| Package | Purpose |
|---|---|
| `nats` | Official NATS JavaScript client |
| `@buyuldawevv/logger` | Logging connection and subscription events |

## Author

[![GitHub](https://img.shields.io/badge/GitHub-buyuldawev-4a95f7?logo=github&logoColor=white)](https://github.com/buyuldawev)
[![npm](https://img.shields.io/badge/npm-%40buyuldawevv-green?logo=npm&logoColor=white)](https://www.npmjs.com/~buyuldawevv)
[![License](https://img.shields.io/npm/l/@buyuldawevv/nats-client?color=green&logo=opensourceinitiative&logoColor=white)](LICENSE)

---

<div align="center">

**Simple messaging. Reliable communication. Better development.**

</div>