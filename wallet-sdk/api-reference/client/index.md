# Client

[Source](https://github.com/asi-alliance/asi-chain-wallet-sdk/blob/dev/src/domains/Client/index.ts)

`Client` is the entry point of the SDK. It owns the open wallets, the networks, the signing sessions, the transaction reservations and the event bus. Create it with `Client.create`, because the constructor is private. The [Wallet](/wallet-sdk/api-reference/wallet/) page covers the objects that `Client` returns.

The SDK keeps no active account. Every call that touches an account takes both a wallet id and an account id. It throws if the wallet is not open or the account does not belong to that wallet.

## Import

```ts
import { Client } from "@asichain/asi-wallet-sdk";
```

## Create the Client

```ts
Client.create(options: ICreateClientOptions): Promise<Client>
```

```ts
interface ICreateClientOptions {
    networksConfig: TNetworksConfig;
    defaultNetwork?: NetworkName;
    storageOptions?: IStorageFabricOptions;
    eventDispatcher?: IClientEventDispatcher;
    onListenerError?: TClientEventListenerErrorHandler;
    flags?: ICreateClientFlags;
    security?: ISessionPolicy;
}
```

| Option | Meaning |
|--------|---------|
| `networksConfig` | Network name mapped to `{ ValidatorURL, ReadOnlyURL, IndexerURL, nodeApiProfile }` and the optional `nativeTokenDecimals`. See [Configure Networks](/wallet-sdk/overview/#configure-networks). |
| `defaultNetwork` | Name of the network to select at start. |
| `storageOptions` | `{ nodeStorageDir }` sets the Node.js storage directory (default `./storage`). The browser build uses IndexedDB and ignores it. |
| `eventDispatcher` | Callbacks fixed at creation time. Prefer `getEventBus()`, which can subscribe at any time. |
| `onListenerError` | Receives the error of an event listener that threw or rejected. |
| `flags` | `{ withInsensitiveCacheStorage }` keeps a cache of public account data, which `getInsensitiveAccountsData()` reads. |
| `security` | Signing session policy. |

`create` also brings storage up to date. It refuses to continue when the data was written by a newer SDK build, when the migration chain is broken, or when an earlier run left a migration unfinished. In those cases it rejects with `StorageSchemaError`, whose `isStorageIntact` flag says whether the data on disk is readable.

`nodeApiProfile` is required on every network and has no default, so a missing or unknown value makes `create` throw. Every URL must be valid.

### Session Policy

```ts
interface ISessionPolicy {
    autoLockMs?: number;
    requirePassword?: RequirePassword;
}
```

- `requirePassword` is `"once-per-session"` (the default) or `"every-signature"`. In the first mode, `openWallet`, `unlockWallet` or the first call that carries a password starts a session, and later operations reuse the decrypted secret until the session ends.
- `autoLockMs` is the length of the session and defaults to `DEFAULT_AUTO_LOCK_MS`, 15 minutes. Activity does not extend a session.

With `requirePassword: "every-signature"` no session is held, every signature needs the password, and `unlockWallet` throws. A non-positive `autoLockMs` switches the client to this mode regardless of `requirePassword`.

```ts
import {
    Client,
    NodeApiProfile,
    RequirePassword,
} from "@asichain/asi-wallet-sdk";

export function createClient(
    validatorUrl: string,
    readOnlyUrl: string,
    indexerUrl: string,
): Promise<Client> {
    return Client.create({
        networksConfig: {
            TestNet: {
                ValidatorURL: validatorUrl,
                ReadOnlyURL: readOnlyUrl,
                IndexerURL: indexerUrl,
                nodeApiProfile: NodeApiProfile.RUST,
            },
        },
        defaultNetwork: "TestNet",
        security: {
            autoLockMs: 5 * 60 * 1000,
            requirePassword: RequirePassword.ONCE_PER_SESSION,
        },
        onListenerError: (name, error) => console.error(name, error),
    });
}
```

## Wallets

```ts
generateMnemonic(strength?: MnemonicStrength): string
generatePrivateKey(): Uint8Array
createHDWallet(payload: ICreateHDWalletPayload, password: string): Promise<Wallet>
createPrivateKeyWallet(payload: ICreatePrivateKeyWalletPayload, password: string): Promise<Wallet>
openWallet(signerId: string, password: string): Promise<Wallet>
closeWallet(walletId: string): void
closeAllWallets(): void
isWalletOpen(walletId: string): boolean
removeWallet(walletId: string): Promise<Wallet>
getWalletManager(): WalletManager
```

```ts
interface ICreateHDWalletPayload {
    mnemonic: string;
    accountName: string;
    index?: number;
}
```

```ts
interface ICreatePrivateKeyWalletPayload {
    privateKey: Uint8Array;
    accountName: string;
}
```

`createHDWallet` and `createPrivateKeyWallet` store the wallet encrypted with the password and return it open but locked.

`openWallet` takes the signer id of a stored wallet, which `getWalletManager().getPublicWalletsMetadata()` lists. It rejects a signer that is already open, decrypts the signer, and with the default policy starts a session.

A wallet is open when it is in memory and unlocked when a session holds its secret. `closeWallet` and `closeAllWallets` drop wallets from memory without touching storage and lock them first. Only `removeWallet` deletes stored data.

Creation is protected against duplicates. A secret that is already stored throws `DuplicateWalletError`, and a key that already belongs to a stored account throws `DuplicateAccountError`. Both errors carry the ids of the existing owner, and the check works even while every wallet is locked. An HD wallet is identified by its mnemonic together with its root HD path, so the same mnemonic on another root path is a different wallet.

If setup fails after the wallet loads, for example because the reservations cannot be restored, the client drops the wallet from memory again.

- A failed `openWallet` can be repeated as it is.
- A failed `createHDWallet`, `createPrivateKeyWallet` or `importWalletKeyfile` has already stored the wallet, so repeating it throws `DuplicateWalletError`. Call `openWallet` instead.

`removeWallet` and `clearPersistence` run exclusively. While one of them runs, new operations are refused with `OperationsSuspendedError`, and operations in flight are waited for first.

## Signing Sessions

```ts
isWalletUnlocked(walletId: string): boolean
unlockWallet(walletId: string, password: string): Promise<void>
lockWallet(walletId: string): void
```

- `unlockWallet` takes the wallet id of a wallet that is already open, not the signer id of a stored one.
- `lockWallet` ends the session and clears the secret from memory, and the `walletLocked` event fires.

Signing without a password after the session has expired throws `WalletLockedError` with status `403`, so a UI can handle it like an expired token and ask for the password again.

## Accounts

```ts
deriveAccount(walletId: string, accountName: string, password: string): Promise<ICreatedAccountData>
removeAccount(walletId: string, accountId: string): Promise<Account>
renameAccount(walletId: string, accountId: string, name: string): Promise<void>
getAccount(walletId: Wallet["id"], accountId: Account["id"]): Account
```

`deriveAccount` returns `{ accountId, account }`. Both `deriveAccount` and `removeAccount` work on HD wallets only and throw `HDWalletOnlyOperationError` on a private-key wallet. `removeAccount` also refuses to remove the last account of a wallet with `LastAccountRemovalError`.

## Networks

```ts
getNetworks(): INetworkRecord[]
getNetworksState(): INetworksState
getNetwork(id: NetworkId): INetworkRecord
getCurrentNetwork(): INetworkRecord
getCurrentNetworkId(): NetworkId
setNetwork(networkId: NetworkId): void
addNetwork(name: NetworkName, config: INetworkConfig): Promise<INetworkRecord>
updateNetwork(id: NetworkId, update: INetworkUpdate): Promise<void>
removeNetwork(id: NetworkId): Promise<void>
isNetworkBusy(networkId?: NetworkId): boolean
hasNetworkReservations(networkId?: NetworkId): boolean
```

```ts
interface INetworkConfig {
    ValidatorURL: string;
    ReadOnlyURL: string;
    IndexerURL: string;
    nodeApiProfile: NodeApiProfile;
    shardId?: string;
    nativeTokenDecimals?: number;
    BridgeBackendURL?: string;
    ExplorerURL?: string;
    FaucetURL?: string;
}
```

```ts
interface INetworkRecord {
    id: NetworkId;
    name: NetworkName;
    config: INetworkConfig;
    isDefault: boolean;
}
```

```ts
interface INetworkUpdate {
    name?: NetworkName;
    config?: Partial<INetworkConfig>;
}
```

`NetworkId` and `NetworkName` are strings. `shardId` is the shard that the SDK expects to sign for, and it defaults to the shard that the validator reports. `BridgeBackendURL`, `ExplorerURL` and `FaucetURL` are optional base URLs for your application, and the SDK does not call them. The `config` of a record returned by the client always has `nativeTokenDecimals` set.

The networks passed to `Client.create` are built in. They have `isDefault: true`, and `updateNetwork` and `removeNetwork` reject them.

A network added with `addNetwork` is custom, gets a generated id, and is stored, so it survives a restart. Address a network by its id, because the name can be edited.

A network with an operation in flight cannot be switched, updated or removed. `setNetwork`, `updateNetwork` and `removeNetwork` throw `NetworkBusyError` until the network is idle.

- `isNetworkBusy` and the `networkBusyChanged` event let a UI disable those controls.
- `hasNetworkReservations` tells whether open wallets hold funds reserved on the network, and removing the network drops those reservations.

Every change to the list or the selection emits one `networksChanged` event with the full state, `{ networks, selectedNetwork }`. A failed storage write changes nothing and emits nothing.

```ts
import { Client, ClientEvent, NodeApiProfile } from "@asichain/asi-wallet-sdk";

export async function addStaging(client: Client, validatorUrl: string, indexerUrl: string): Promise<void> {
    const unsubscribe = client
        .getEventBus()
        .on(ClientEvent.NETWORKS_CHANGED, ({ networks, selectedNetwork }) => {
            console.log(networks.length, "networks, selected:", selectedNetwork.name);
        });

    const staging = await client.addNetwork("Staging", {
        ValidatorURL: validatorUrl,
        ReadOnlyURL: validatorUrl,
        IndexerURL: indexerUrl,
        nodeApiProfile: NodeApiProfile.RUST,
    });
    client.setNetwork(staging.id);

    unsubscribe();
}
```

## Balances and Amounts

```ts
getBalance(address: Address): Promise<bigint>
getAvailableBalance(walletId: string, accountId: string): Promise<bigint>
toDisplayAmount(atomicAmount: bigint): string
toExactAtomicAmount(amount: string): bigint
toAtomicAmount(amount: number | string): bigint
getTransferGasReserve(): bigint
```

`getBalance` returns the total balance of an address on the current network. `getAvailableBalance` subtracts the funds that pending reservations hold. Amounts are `bigint` values in [atomic units](/reference/glossary/#atomic-units).

The conversion methods use `nativeTokenDecimals` of the current network, an integer from 0 to 18. It defaults to 8 and the SDK does not read it from the node, while ASI has 18 decimal places. Without `nativeTokenDecimals: 18` in the config of an ASI network, the methods give amounts that are off by a factor of 10^10. The `amount` and `gasCost` of pending entries in `getTransactionsHistory` use the same decimals.

To pass the decimals yourself, use the functions of the same names from [Functions](/wallet-sdk/api-reference/functions/#toexactatomicamount), for example `toExactAtomicAmount("10", 18)`. See [Token Amounts](/reference/token-amounts/).

`toAtomicAmount` is deprecated in favor of `toExactAtomicAmount`. `getTransferGasReserve` returns the amount in atomic units that a transfer with the default phlo limit and price holds back for gas.

A balance that cannot be trusted throws `BalanceUnavailableError` with status `502`, carrying the address and a reason. It never resolves to `0n`, because an unreachable node, a vault that reports an error and an empty account are three different outcomes.

## Transfers and Deploys

```ts
transfer(request: ITransferRequest, password?: string): Promise<IReservedOperationResult>
deploy(request: IDeployRequest, password?: string): Promise<IReservedOperationResult>
signDeploy(request: ISignDeployRequest, password?: string): Promise<SignedResult>
exploreDeploy(rholang: string): Promise<unknown>
watchDeploy(deployId: string, callbacks?: IDeployWatchCallbacks, options?: IDeployWatchOptions): IDeployWatchHandle
```

```ts
interface ITransferRequest {
    walletId: string;
    accountId: string;
    to: Address;
    amount: bigint;
    shardId?: string;
}
```

```ts
interface IDeployRequest {
    walletId: string;
    accountId: string;
    term: string;
    phloLimit?: number;
    phloPrice?: PhloPrice;
    shardId?: string;
}
```

```ts
interface ISignDeployRequest {
    walletId: string;
    accountId: string;
    term: string;
    phloLimit?: number;
    phloPrice?: PhloPrice;
    shardId?: string;
}
```

```ts
interface IReservedOperationResult {
    deployId: string;
    subscribe: (callbacks: IDeployWatchCallbacks) => () => void;
}
```

```ts
interface IDeployWatchCallbacks {
    onConfirmed?: (result: IDeployConfirmedResult) => void;
    onError?: (error: Error) => void;
    onStatus?: (status: IDeployStatusResult, deployId: string) => void;
    onVerdict?: (error: DeployVerdictError) => void;
}
```

`PhloPrice` is `number | string | bigint`.

`watchDeploy` polls the node until the deploy is finalized and ends the watch on a verdict or a timeout. `IDeployWatchOptions` sets the poll interval and the limit:

```ts
interface IDeployWatchOptions {
    intervalMs?: number;
    timeoutMs?: number;
}
```

`intervalMs` defaults to 5000 and `timeoutMs` to 180000. When the time is up, `onError` receives a `DeployTimeoutError`, and the deploy may be processed later.

`onConfirmed` receives `IDeployConfirmedResult`, and `onStatus` receives `IDeployStatusResult` on every poll:

```ts
interface IDeployConfirmedResult {
    deployId: string;
    blockHash?: string;
}

type IDeployStatusResult =
    | { status: DeployStatus.DEPLOYING | DeployStatus.INCLUDED_IN_BLOCK | DeployStatus.FINALIZED }
    | { status: DeployStatus.CHECK_ERROR; errorMessage: string }
    | { status: DeployStatus.REJECTED | DeployStatus.EXPIRED | DeployStatus.FAILED; detail?: string };
```

```ts
enum DeployStatus {
    DEPLOYING = "Deploying",
    INCLUDED_IN_BLOCK = "IncludedInBlock",
    FINALIZED = "Finalized",
    CHECK_ERROR = "CheckingError",
    REJECTED = "Rejected",
    EXPIRED = "Expired",
    FAILED = "Failed",
}
```

`REJECTED`, `EXPIRED` and `FAILED` are verdicts. For a verdict the watch calls `onVerdict` and then `onError` with the same `DeployVerdictError`, which carries `deployId`, `state` and `detail`.

`password` is optional. When a session is active, leave it out. When you pass it and the policy holds sessions, the call starts the session before it signs.

`transfer` and `deploy` reserve funds before they send the deploy. The reservation is stored first. Its `deployId` is the deploy signature, which is known before the node answers, so a crash while the request is in flight cannot lose the lock. A deploy reserves `phloLimit * phloPrice`. What happens to the funds depends on how the submission ends.

| Submission outcome | Reservation | Error |
|--------------------|-------------|-------|
| The node accepted the deploy | Kept until the deploy is confirmed or the reservation expires | none |
| The node refused it (HTTP 4xx, or HTTP 503 with a queue or admission refusal) | Removed, funds released | `DeploySubmissionRejectedError`, status `400`, or a subclass: `DeployRefusedError` (`413`, `400` or `503`), `DeployAdmissionRefusedError` and `DeployQueueRefusedError` (`503`) |
| The outcome is unknown (dropped connection, timeout, other HTTP 5xx) | Kept, because the deploy may land later | `ApiRequestError`, status `502` |
| The wallet was closed before the deploy left | Removed, nothing is sent | `DomainClosedError`, status `410` |

`DeploySubmissionRejectedError` extends `ApiRequestError`, so a handler for `ApiRequestError` also catches it. The three subclasses carry `deployId` and `retryable`, and `retryAfterMs` when the node sends a `Retry-After` header. A queue refusal also has `queueCode` and `queueCause`. See [Error Types](/wallet-sdk/api-reference/error-types/).

`signDeploy` builds the deploy, signs it and returns `{ data, deployer, signature, sigAlgorithm }` without sending anything and without creating a reservation.

Use it when you submit the deploy yourself, and pair it with `addTransactionReservation`. It reads the current block number from the network.

`phloLimit`, `phloPrice` and `shardId` are optional. The defaults are:

- for `phloLimit`, `DEFAULT_PHLO_LIMIT`, or the maximum [phlo](/reference/glossary/#phlo) limit of the node if that is lower
- for `phloPrice`, the minimum phlo price that the node reports in its status, and `DEFAULT_PHLO_PRICE` only while the SDK has not read that status
- the shard `"root"`

A `phloLimit` above the maximum of the node and a `phloPrice` below its minimum are rejected before anything is signed. So are a blank `term` and a non-positive phlo value.

```ts
import { Client } from "@asichain/asi-wallet-sdk";

export async function signOnly(client: Client, walletId: string, accountId: string, password: string): Promise<string> {
    const signed = await client.signDeploy(
        { walletId, accountId, term: "new x in { Nil }" },
        password,
    );
    return signed.signature;
}
```

```ts
getMinPhloPrice(): Promise<bigint>
getMaxPhloLimit(): Promise<bigint | null>
```

`getMinPhloPrice` and `getMaxPhloLimit` return the minimum phlo price and the maximum phlo limit that the node reports in its status. `getMaxPhloLimit` resolves to `null` when the node reports no maximum.

`exploreDeploy` runs read-only [Rholang](/reference/glossary/#rholang) and needs no password. `watchDeploy` polls the status of a deploy and returns `{ cancel, done }`, where `done` is a promise of the `IDeployConfirmedResult`.

## Reservations

```ts
getReservations(walletId: string): Promise<ITransactionReservation[]>
addTransactionReservation(request: TTransactionReservationRequest, password?: string): Promise<ITransactionReservation>
updateTransactionReservation(reservationId: ITransactionReservation["id"], request: TTransactionReservationRequest, password?: string): Promise<ITransactionReservation>
removeTransactionReservation(walletId: string, reservationId: ITransactionReservation["id"]): Promise<ITransactionReservation>
```

`transfer` and `deploy` create reservations on their own. Use the three write methods for deploys that you submit outside the SDK, for example through a hardware signer or a relayer. The reservation locks the funds, so the available balance and the pending history stay correct.

A request is `{ walletId, accountId }` plus either a transfer or a deploy description.

```ts
interface ITransferReservationMeta {
    kind: "transfer";
    to: Address;
    amount: bigint;
}
```

```ts
interface IDeployReservationMeta {
    kind: "deploy";
    term?: string;
}
```

Both also carry `deployId`, `pendingAmount` and `gasCost`. `pendingAmount` is the total to lock in atomic units. Every call validates the request before it stores anything.

- `deployId` is not empty and unique among the live reservations of the network.
- `pendingAmount` is positive and fits the remote balance minus what is already reserved. Reserving the whole balance is allowed.
- `gasCost` is not negative and does not exceed `pendingAmount`.
- For a transfer, `to` is a valid checksummed address, `amount` is positive, and `amount + gasCost` fits inside `pendingAmount`.

`updateTransactionReservation` keeps the reservation id and checks the balance against the change of `pendingAmount`, so shrinking a reservation never fails on funds. It cannot move a reservation to another account or network. To do that, remove the reservation and add a new one. While an action on an account, deploy or reservation is running, a second action on the same one throws `ReservationActionInProgressError`.

A reservation expires after `RESERVATION_EXPIRATION_TIME` and is released when the deploy is confirmed.

## History

```ts
getTransactionsHistory(walletId: string, accountId: string, options?: ITransactionsHistoryOptions): Promise<Transaction[]>
```

```ts
interface ITransactionsHistoryOptions {
    sources?: THistorySource[];
    pagination?: Pagination;
}
```

```ts
type THistorySource = "pending" | "executed";
type Pagination = Partial<{ offset: number; limit: number }>;
```

`getTransactionsHistory` merges the indexed history of the account with its pending transactions on the current network. It removes duplicates by deploy id, so the indexed row wins once the deploy is confirmed, and sorts newest first.

The `sources` option is `["pending", "executed"]` by default. With `["pending"]` the method reads reservations only and never calls the indexer.

The two sides come from different backends, because a reservation is released when the node confirms the deploy and the indexer ingests the block later. For a short time a transaction can therefore be in both lists or in neither.

Use only the first page of the executed history, and raise `limit` to read more, because the indexer query applies `offset` and `limit` to transfers and deployments separately.

## Keyfiles

```ts
getExportedAccountData(walletId: string, accountId: string): IAccountKeyfile
exportWalletKeyfile(walletId: string, password: string): Promise<IWalletKeyfile>
previewWalletKeyfileImport(source: unknown, password: string): Promise<IKeyfileImportPreview>
importWalletKeyfile(source: unknown, password: string, options?: IImportWalletKeyfileOptions): Promise<Wallet>
importKeyfileAccounts(source: unknown, password: string, options?: IImportWalletKeyfileOptions): Promise<IKeyfileAccountsImportResult>
```

```ts
interface IImportWalletKeyfileOptions {
    accountIndexes?: number[];
}
```

There are two kinds of keyfile, told apart by `type`:

- A wallet keyfile (`asi-wallet-keyfile`) holds the encrypted secret and the encrypted account list, and it restores a wallet.
- An account keyfile (`asi-account-keyfile`) from `getExportedAccountData` is a public descriptor with the name, address and index. It holds no key material and restores nothing.

`previewWalletKeyfileImport` writes nothing. It decrypts the keyfile, derives its accounts and marks each one `"new"` or `"already-imported"`. `source` can be the object or its JSON string.

A keyfile is matched to a stored wallet by its secret and, for HD wallets, its root HD path, so accounts are never merged into a wallet that would derive other keys.

The account list is limited to:

- `MAX_KEYFILE_ACCOUNTS` (1000) entries;
- account names of at most `MAX_KEYFILE_ACCOUNT_NAME_LENGTH` (128) characters.

The SDK does not apply those limits when you create or rename an account.

```ts
import { Client, KeyfileImportAccountStatus } from "@asichain/asi-wallet-sdk";

export async function restoreKeyfile(client: Client, keyfile: unknown, password: string): Promise<void> {
    const preview = await client.previewWalletKeyfileImport(keyfile, password);

    if (preview.existingSignerId) {
        // The secret is stored already, so import only the new accounts.
        const accountIndexes = preview.accounts.flatMap((account) =>
            account.status === KeyfileImportAccountStatus.NEW && account.index !== null
                ? [account.index]
                : [],
        );
        await client.importKeyfileAccounts(keyfile, password, { accountIndexes });
    } else {
        await client.importWalletKeyfile(keyfile, password);
    }
}
```

## Events

```ts
getEventBus(): IClientEventSource
```

`getEventBus()` returns a typed source with `on(name, listener)` and `off(name, listener)`. `on` returns an unsubscribe function. You can subscribe and unsubscribe at any time.

A listener that throws or rejects does not break the other listeners or the operation that emitted the event. Its error goes to `onListenerError`.

| Event | Payload | Emitted when |
|-------|---------|--------------|
| `walletsChanged` | `Wallet[]` | A wallet was opened, closed, created, imported or removed |
| `accountsChanged` | `walletId, Account[]` | The accounts of an open wallet changed |
| `networksChanged` | `INetworksState` | A network was added, updated, removed or selected |
| `reservationsChanged` | `TReservationsByWallet` | A reservation was added, replaced, removed, confirmed or expired |
| `networkBusyChanged` | `networkId, isBusy` | An operation started or finished on a network |
| `walletLocked` | `walletId` | A signing session ended, by `lockWallet` or by the auto-lock |
| `walletFingerprintUpgraded` | `walletId` | A wallet was opened and its stored fingerprint was replaced with the one computed from its key |

The names are the values of the `ClientEvent` enum.

## Cleanup

```ts
clearPersistence(): Promise<void>
getInsensitiveAccountsData(): Promise<IInsensitiveCacheRecord[]>
close(): Promise<void>
```

- `clearPersistence` closes the open wallets, deletes all stored data and emits `walletsChanged`. Wallets that are being opened, created or imported are discarded, and their calls reject with `WalletOperationCancelledError`.
- `getInsensitiveAccountsData` needs the `withInsensitiveCacheStorage` flag.
- `close` locks and drops every open wallet, removes the event listeners, and shuts down the storage and the network clients. Closing twice does nothing.
