# Explorer Components

The Explorer is a React frontend. It reads indexed history from [Hasura](/reference/glossary/#hasura) over [GraphQL](/reference/glossary/#graphql) and checks the [Indexer](/reference/glossary/#indexer) directly for sync status.

← [Back to Component Diagrams](/architecture/component-diagrams/)

## Explorer Requests

| Browser request | Where it goes |
|---|---|
| Queries and subscriptions | Hasura over HTTP and WebSocket, using `REACT_APP_GRAPHQL_URL` and `REACT_APP_GRAPHQL_WS_URL` |
| `GET /api/indexer/status` | The Explorer web server forwards the request to the Rust Indexer at `INDEXER_STATUS_URL`, which ends in `/status` |
| `GET /api/indexer/address/{address}` | The server forwards balance lookups to the configured address endpoint, by default the Indexer's `/api/address/{address}` route |

The [browser configuration](https://github.com/asi-alliance/asi-chain-explorer/blob/ed81f26286ffc4340607274679332b8ff82367b2/src/runtimeConfig.ts#L35-L37) defaults to `/api/indexer` for `REACT_APP_INDEXER_API_URL`. The [Explorer proxy](https://github.com/asi-alliance/asi-chain-explorer/blob/ed81f26286ffc4340607274679332b8ff82367b2/nginx.conf#L48-L73) exposes these specific HTTP paths. The [entrypoint](https://github.com/asi-alliance/asi-chain-explorer/blob/ed81f26286ffc4340607274679332b8ff82367b2/docker-entrypoint.sh#L9-L20) sets their upstream URLs.

## Indexer Status

The [Indexer HTTP API](https://github.com/asi-alliance/asi-chain-indexer/blob/5ebc8b887d947ad92e6443cb59cb2db361b1bd32/crates/indexer/src/api/mod.rs#L169-L187) listens on `MONITORING_PORT` (default `9090`). Its [status response](https://github.com/asi-alliance/asi-chain-indexer/blob/5ebc8b887d947ad92e6443cb59cb2db361b1bd32/crates/indexer/src/api/status.rs#L162-L222) separates the saved cursor from the latest observed height.

- `indexer.last_indexed_block` is the last completed height. The initial value is `-1`.
- `node.latest_block` is the observer's last reported finalized height. When the observer is unreachable, this field and `indexer.sync_lag` are `null`.
- `indexer.sync_lag` is the distance in heights, with a minimum of zero. For example, a finalized height of 105 and a cursor of 102 give a lag of 3, even if those heights contain more than three blocks.

The [Explorer status panel](https://github.com/asi-alliance/asi-chain-explorer/blob/ed81f26286ffc4340607274679332b8ff82367b2/src/hooks/useIndexerStatus.ts#L20-L45) compares the two heights itself. If the cursor exceeds the observed height, the panel shows **Ahead of node** even though the API reports a lag of zero.

A lag of zero can coexist with gaps in stored history or outstanding transfer jobs. Check `coverage` and `transfer_replay` for those cases. The [health and readiness handlers](https://github.com/asi-alliance/asi-chain-indexer/blob/5ebc8b887d947ad92e6443cb59cb2db361b1bd32/crates/indexer/src/api/status.rs#L19-L60) report process liveness (`/health`) and database and observer availability (`/ready` or `/readiness`).

## Indexer Database

The Rust Indexer owns the PostgreSQL schema. A fresh database starts with the [baseline](https://github.com/asi-alliance/asi-chain-indexer/blob/5ebc8b887d947ad92e6443cb59cb2db361b1bd32/migrations/20261212000000_baseline.sql) and applies [forward migrations](https://github.com/asi-alliance/asi-chain-indexer/blob/5ebc8b887d947ad92e6443cb59cb2db361b1bd32/migrations/README.md) in timestamp order. These include changes to network metrics and a queue for transfer replay.

The [Hasura setup script](https://github.com/asi-alliance/asi-chain-indexer/blob/5ebc8b887d947ad92e6443cb59cb2db361b1bd32/scripts/full-init-hasura.sh#L47-L78) tracks 12 tables, 8 views and 4 functions. For example, Explorer can query `block_heights_view` and `native_transfer_lifecycle`. The underlying height summaries, raw transfer calls and results, replay jobs and metrics buckets stay internal.

<Diagram name="explorer-tables" caption="Foreign keys link indexed rows to blocks by hash. The group below shows tables without foreign keys." />

The diagram omits one link table for readability. `native_transfer_result_aliases` pairs a result with an additional call. The tables below include this relation.

### Keys and Relations

| Table and Key | Related Tables |
|---|---|
| `blocks`<br>Key `block_hash` varchar | Each by `block_hash`:<br>`block_parents`<br>`deployments`<br>`transfers`<br>`validator_bonds`<br>`block_validators`<br>`balance_states`<br>`native_transfer_calls`<br>`native_transfer_results`<br>`transfer_replay_jobs` |
| `block_parents`<br>Key `block_hash` varchar, `parent_hash` varchar | `blocks` by `block_hash` |
| `deployments`<br>Key `deploy_id` varchar | `blocks` by `block_hash`<br>`transfers` by `deploy_id`<br>`native_transfer_calls` by `deploy_id`<br>`native_transfer_results` by `deploy_id` |
| `transfers`<br>Key `id` bigint | `blocks` by `block_hash`<br>`deployments` by `deploy_id`<br>at most one `native_transfer_results` row by `native_result_id` |
| `native_transfer_calls`<br>Key `id` varchar | `blocks` by `block_hash`<br>`deployments` by `deploy_id`<br>`native_transfer_results` by `call_id` |
| `native_transfer_results`<br>Key `id` varchar | `blocks` by `block_hash`<br>`deployments` by `deploy_id`<br>`native_transfer_calls` by `call_id`<br>at most one `transfers` row by `native_result_id` |
| `native_transfer_result_aliases`<br>Key `result_id` varchar, `call_id` varchar | `native_transfer_results` by `result_id`<br>`native_transfer_calls` by `call_id` |
| `transfer_replay_jobs`<br>Key `block_hash` varchar | `blocks` by `block_hash` |
| `validator_bonds`<br>Key `id` bigint | `blocks` by `block_hash` |
| `block_validators`<br>Key `block_hash` varchar, `validator_public_key` varchar | `blocks` by `block_hash` |
| `balance_states`<br>Key `id` bigint | `blocks` by `block_hash` |
| `validators`<br>Key `public_key` varchar | none |
| `pending_deploys`<br>Key `sig` varchar | none |
| `epoch_transitions`<br>Key `id` bigint | none |
| `network_stats`<br>Key `id` bigint | none |
| `indexer_state`<br>Key `key` varchar | none |
| `network_metrics_buckets`<br>Key `bucket_start` timestamptz | none |
| `network_tps_seconds`<br>Key `second_start` timestamptz | none |
| `block_heights`<br>Key `height` bigint | none |

### Main Columns

| Table | Main Columns |
|---|---|
| `blocks` | `block_number` bigint<br>`proposer` varchar<br>`finalization_status` varchar<br>`deployment_count` int<br>`block_size` bigint<br>`token_decimals` int |
| `block_parents` | `parent_index` int |
| `deployments` | `block_hash` varchar<br>`deployer_address` varchar<br>`phlo_cost` bigint<br>`errored` boolean<br>`status` varchar<br>`deployment_action` varchar |
| `transfers` | `deploy_id` varchar<br>`block_hash` varchar<br>`from_address` varchar<br>`to_address` varchar<br>`amount_dust` numeric<br>`status` varchar<br>`event_index` int<br>`native_result_id` varchar |
| `native_transfer_calls` | `block_hash` varchar<br>`deploy_id` varchar<br>`event_index` int<br>`requested_amount` text |
| `native_transfer_results` | `call_id` varchar<br>`block_hash` varchar<br>`deploy_id` varchar<br>`phase` varchar<br>`success` boolean |
| `native_transfer_result_aliases` | none besides the key |
| `transfer_replay_jobs` | `block_number` bigint<br>`state` text<br>`attempts` int<br>`next_attempt` timestamptz |
| `validator_bonds` | `block_hash` varchar<br>`validator_public_key` varchar<br>`stake` numeric |
| `block_validators` | none besides the key |
| `balance_states` | `address` varchar<br>`block_hash` varchar<br>`unbonded_balance_dust` numeric<br>`bonded_balance_dust` numeric |
| `validators` | `status` varchar<br>`total_stake` numeric |
| `pending_deploys` | `deployer_address` varchar<br>`is_rejected` boolean |
| `epoch_transitions` | `epoch_number` bigint<br>`start_block` bigint<br>`end_block` bigint |
| `network_stats` | `block_number` bigint<br>`active_validators` int<br>`consensus_status` varchar |
| `indexer_state` | `value` text |
| `network_metrics_buckets` | `deployments_count` bigint<br>`transfers_count` bigint |
| `network_tps_seconds` | `deployments_count` bigint |
| `block_heights` | `block_count` int<br>`latest_block_hash` varchar<br>`latest_timestamp` bigint<br>`finalized_count` int |

### Amounts and Precision

Amounts in [atomic units](/reference/glossary/#atomic-units), which this schema calls [dust](/reference/glossary/#dust), are `NUMERIC(78,0)` and limited to the unsigned 256-bit range. These columns are:

- `amount_dust`
- `stake`
- `total_stake`
- `bonded_balance_dust`
- `unbonded_balance_dust`
- `phlo_price` in `deployments` and `pending_deploys`

The matching `*_asi` columns are `NUMERIC(155,77)`, and the generated totals in `balance_states` are one digit wider.

These tables carry a `token_decimals` column: `blocks`, `transfers`, `validators`, `validator_bonds`, `balance_states` and `native_transfer_calls`.

A `validators` row is linked to `validator_bonds` only by the public key value.

## Next Steps

<CardGrid columns="2">
<DocCard title="Container Images" href="/reference/container-images/">Published frontend and indexer images</DocCard>
<DocCard title="Data Flow" href="/architecture/data-flow/">How chain data reaches the explorer through the indexer</DocCard>
</CardGrid>
