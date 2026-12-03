# Constants

[Source](https://github.com/asi-alliance/asi-chain-wallet-sdk/blob/dev/src/utils/constants/index.ts) · [Config](https://github.com/asi-alliance/asi-chain-wallet-sdk/blob/dev/src/config/index.ts)

The SDK exports these constants from the package root. They cover the chain and the token, node responses, gas, timeouts and keyfile limits.

## Import

```ts
import { GasFee, SCALA_FAULT_TOLERANCE_THRESHOLD } from "@asichain/asi-wallet-sdk";
```

## Constants

### Chain and Token

`ASI_CHAIN_PREFIX` has the type `{ coinId: string; version: string }` and the value `{ coinId: "000000", version: "00" }`. It is prepended to the address payload before the checksum is calculated.

| Constant | Type | Value | Description |
|----------|------|-------|-------------|
| `ASI_DECIMALS` | `number` | `8` | Exponent used to compute `ASI_BASE_UNIT`. The conversion functions take `decimals` as an argument instead. |
| `NATIVE_TOKEN_DECIMALS_AMOUNT` | `number` | `8` | Fallback precision. An [`Asset`](/wallet-sdk/api-reference/asset/) without `decimals` gets it, and so does a network config without `nativeTokenDecimals`. The `Client` conversion methods use the value of the current network. For ASI pass `18`. |
| `ASI_COIN_TYPE` | `number` | `60` | BIP-44 coin type of ASI. |
| `MAX_NATIVE_TOKEN_DECIMALS` | `number` | `18` | Largest allowed `nativeTokenDecimals` of a network. |
| `POWER_BASE` | `number` | `10` | Base used to compute `ASI_BASE_UNIT`. |
| `ASI_BASE_UNIT` | `bigint` | `100_000_000n` | `POWER_BASE ** ASI_DECIMALS`. |
| `PRIVATE_KEY_LENGTH` | `number` | `32` | Length of a secp256k1 private key in bytes. |
| `MAX_INT64` | `bigint` | `(1n << 63n) - 1n` | Largest signed 64-bit integer. |
| `MAX_UINT256` | `bigint` | `(1n << 256n) - 1n` | Largest unsigned 256-bit integer. |

ASI has 18 decimal places. Pass `18` as `decimals` to the functions in [Functions](/wallet-sdk/api-reference/functions/). `DEFAULT_ASSET` has 8 decimals, so create your own `Asset` with `decimals: 18` for ASI balances. See [Token Amounts](/reference/token-amounts/).

### Node Responses

| Constant | Type | Value | Description |
|----------|------|-------|-------------|
| `SCALA_FAULT_TOLERANCE_THRESHOLD` | `number` | `0.99` | A deploy counts as finalized on a Scala node when its fault tolerance is at least this value. |
| `INVALID_BLOCK_NUMBER` | `number` | `-1` | Returned by `BlockService.getLatestBlockNumber()` when the block number cannot be read. |

The SDK uses this threshold only for a network with the `SCALA` node API profile. With `RUST` it reads the finalization state that the node reports.

### Gas

`GasFee` is the object `{ MIN: 170000n, MAX: 250000n }`. It holds the lower and upper bounds of the gas cost, as `bigint` in [atomic units](/reference/glossary/#atomic-units), for a network with the `SCALA` node API profile. There the SDK adds `GasFee.MAX` to the amount of a transfer that it reserves. With the `RUST` profile it adds the maximum phlo charge, `phloLimit * phloPrice`, which `getTransferGasReserve` of [Client](/wallet-sdk/api-reference/client/#balances-and-amounts) returns.

| Constant | Type | Value | Description |
|----------|------|-------|-------------|
| `DEFAULT_PHLO_LIMIT` | `number` | `500000` | [Phlo](/reference/glossary/#phlo) limit of a deploy when none is given, unless the node reports a lower maximum phlo limit. |
| `DEFAULT_PHLO_PRICE` | `number` | `1` | Phlo price that the SDK assumes before it has read the minimum phlo price from the node status. After that, a deploy without a price uses the minimum of the node. |

### Timeouts

| Constant | Type | Value | Description |
|----------|------|-------|-------------|
| `DEFAULT_REQUEST_TIMEOUT` | `number` | `30000` | Timeout of a node request, in milliseconds. |
| `DEPLOY_STATUS_POLLING_TIMEOUT` | `number` | `180000` | How long a deploy is polled for its status, in milliseconds. |
| `RESERVATION_EXPIRATION_TIME` | `number` | `300000` | Lifetime of a transaction reservation, which is the funds that the SDK sets aside for a pending transfer or deploy, in milliseconds. |
| `DEFAULT_AUTO_LOCK_MS` | `number` | `900000` | Time after which a signing session locks itself, in milliseconds. |
| `DEFAULT_DRAIN_TIMEOUT_MS` | `number` | `10000` | Default time a closing domain waits for its running operations to finish, in milliseconds. |
| `SUBMISSION_SETTLE_TIMEOUT_MS` | `number` | `40000` | How long the SDK waits for the deploy submissions of a wallet to settle, in milliseconds. Equals `DEFAULT_REQUEST_TIMEOUT` plus `DEFAULT_DRAIN_TIMEOUT_MS`. |

### Enums and Limits

- `RequirePassword` is `{ ONCE_PER_SESSION: "once-per-session", EVERY_SIGNATURE: "every-signature" }`. It sets whether signing asks for the password once per session or on every signature.
- `ExportFormat` is `{ JSON: "json", CSV: "csv" }`. It is the output format of `ExportKeyfileService` exports.
- `KeyfileTypes` is `{ WALLET: "asi-wallet-keyfile", ACCOUNT: "asi-account-keyfile" }`. It is the type field of an exported keyfile.

| Constant | Value | Description |
|----------|-------|-------------|
| `ASI_WALLET_KEYFILE_VERSION` | `1` | Version of the keyfile format. |
| `MAX_KEYFILE_ACCOUNTS` | `1000` | Maximum number of accounts in one keyfile. |
| `MAX_KEYFILE_ACCOUNT_NAME_LENGTH` | `128` | Maximum length of an account name in a keyfile, in characters. |
| `DEFAULT_NODE_STORAGE_DIR` | `"./storage"` | Directory of the Node.js storage when none is given. |

The package also exports regular expressions, storage version numbers and other constants that the SDK uses internally. Their types are in the package typings.
