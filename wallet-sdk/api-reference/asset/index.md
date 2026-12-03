# Asset

[Source](https://github.com/asi-alliance/asi-chain-wallet-sdk/blob/dev/src/domains/Asset/index.ts)

An `Asset` is the model of a token. It holds the identifier, the name and the number of decimals, and optionally the address of its contract. `AssetsService.getBalance` takes an `Asset` and returns it together with the balance.

The module also defines the types `AssetId = string` and `Assets = Map<AssetId, Asset>`.

## Import

```ts
import { Asset, DEFAULT_ASSET } from "@asichain/asi-wallet-sdk";
```

## Constructor

```ts
new Asset({ id, name, decimals, contractAddress }: IAssetOptions)
```

```ts
interface IAssetOptions {
    id: string;
    name: string;
    decimals?: number;
    contractAddress?: string;
}
```

| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` | Unique asset identifier. |
| `name` | `string` | Human-readable asset name. |
| `decimals` | `number` | Optional. Number of decimal places. Defaults to `NATIVE_TOKEN_DECIMALS_AMOUNT` (`8`). For ASI pass `18`. |
| `contractAddress` | `string` | Optional. Address of the token contract. `getContractAddress()` returns `null` when it is not set. |

## Methods

All four methods are plain getters.

### getId()

```ts
getId(): string
```

### getName()

```ts
getName(): string
```

### getDecimals()

```ts
getDecimals(): number
```

### getContractAddress()

```ts
getContractAddress(): string | null
```

## Default Asset

`Client.getBalance` and `Client.transfer` use an `Asset` with the same `id` and `name` as `DEFAULT_ASSET` and the `nativeTokenDecimals` of the current network.

An `Account` also takes `DEFAULT_ASSET` as its primary asset unless another one is given. The fields of `DEFAULT_ASSET` are:

- `name`, which is `"ASI"`
- `id`, which is random and generated when the SDK loads
- `decimals`, which is the default `NATIVE_TOKEN_DECIMALS_AMOUNT` (`8`)

ASI has 18 decimal places, so `DEFAULT_ASSET` does not describe ASI exactly. To read a balance with `AssetsService.getBalance`, create your own `Asset` with `decimals: 18`.

An `Asset` for ASI with 18 decimal places is created like this:

```ts
new Asset({ id: "asi", name: "ASI", decimals: 18 });
```

## Example

```ts
import { Asset } from "@asichain/asi-wallet-sdk";

const token = new Asset({ id: "demo-token", name: "Demo", decimals: 6 });

console.log(token.getName(), token.getDecimals(), token.getContractAddress()); // Demo 6 null
```
