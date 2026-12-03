# Token Amounts

ASI has 18 decimal places, so 1 ASI is 1,000,000,000,000,000,000 atomic units. The wallet takes amounts in ASI, while the [Wallet CLI](/cli/usage/) takes atomic units. This page shows how to convert ASI to atomic units and how to keep amounts exact in code. The CLI prints atomic units as `dust`.

## Fees

A deploy pays for its work in phlo ([definition](/reference/glossary/#phlo)). The fee is the phlo used multiplied by the phlo price, and the price is in atomic units of ASI per phlo. ASI:Chain TestNet sets these values:

| Setting | Value |
|---|---|
| Minimum phlo price | `100000000000` (10^11), which is 0.0000001 ASI per phlo |
| Phlo limit per deploy | 20,000,000 |
| Most a deploy can cost at the minimum price | 2 ASI |
| Ordinary transfer | 348,944 phlo, about 0.035 ASI |

`GET /api/status` reports the first two as `minPhloPrice` and `maxPhloLimit`. A deploy with a lower price than `minPhloPrice` is rejected.

## Faucet Amount

The TestNet faucet sends 100 ASI (`100000000000000000000` atomic units) per request. It refuses an address whose balance is 20,000 ASI or more. `GET https://faucet.testnet.asichain.io/api/config` returns both values. See [Faucet](/faucet/usage/).

## Convert ASI and Atomic Units

One ASI is 10^18 atomic units. Convert with integer arithmetic. Reject input with more than 18 fraction digits instead of rounding it.

| ASI | Atomic Units |
| --- | --- |
| `0.000000000000000001` | `1` |
| `0.00000001` | `10000000000` |
| `0.5` | `500000000000000000` |
| `1` | `1000000000000000000` |
| `1.000000000000000001` | `1000000000000000001` |
| `10` | `10000000000000000000` |

One atomic unit is `0.000000000000000001` ASI. For example, the raw amount `1500000000000000000` represents `1.5` ASI.

## Keep Amounts Exact

A JavaScript `number` holds integers exactly only up to `9007199254740991` (`2^53 - 1`). One ASI with 18 decimals is already larger.

The largest signed int64 is `9223372036854775807`, which is `9.223372036854775807` ASI with 18 decimals.

Keep amounts as decimal strings and do the arithmetic with `bigint`. Build the `bigint` from the original string, because `BigInt(number)` cannot bring back digits that the `number` has already lost. Do not use `Number` or `parseFloat` for signing, balances or fees.

The example formats an amount and sends nothing:

```ts
const decimals = 18;
const raw = "1000000000000000001";
const atomic = BigInt(raw);
const unit = 10n ** BigInt(decimals);
const whole = atomic / unit;
const fraction = (atomic % unit).toString().padStart(decimals, "0");

console.log(`${whole}.${fraction}`); // 1.000000000000000001
console.log(JSON.stringify({ amount: atomic.toString() })); // {"amount":"1000000000000000001"}
console.log(BigInt(Number(raw))); // 1000000000000000000n, the last digit is lost
```

`JSON.stringify` throws a `TypeError` on a `bigint`, so convert it to a string first. Format each history record with the decimals it was recorded with. Show a balance that cannot be loaded as unknown, never as zero.

## Check the Network Configuration

A [Rust node](/nodes/image/) reports its token in `GET /api/status`, for example `curl -s https://rpc.testnet.asichain.io/api/status`, in these fields:

- `nativeTokenName`
- `nativeTokenSymbol`
- `nativeTokenDecimals`

The symbol alone does not identify a network. Check `networkId` and `shardId` in the same response as well.

For ASI, start every node with these flags:

- `--native-token-name ASI`
- `--native-token-symbol ASI`
- `--native-token-decimals 18`

`GET /api/status` then reports `ASI` and `18`. See [Set Up a Private Shard](/nodes/private-shard/).

The token values are fixed at genesis. A node that joins a network needs the values of that network, and a node restarted with other values stops. Transaction history entries keep the decimals of the network they were recorded on, so do not rescale them.

## Next Steps

<CardGrid columns="2">
<DocCard title="Functions" href="/wallet-sdk/api-reference/functions/">Convert amounts between ASI and atomic units</DocCard>
<DocCard title="Wallet CLI" href="/cli/usage/">Raw amounts for the send command</DocCard>
<DocCard title="Node Image" href="/nodes/image/">Run the Rust node from its image</DocCard>
<DocCard title="Container Images" href="/reference/container-images/">The published images and where to find their tags</DocCard>
</CardGrid>
