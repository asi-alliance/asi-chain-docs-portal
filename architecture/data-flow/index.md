# Data Flow

This page shows how chain data reaches the explorer and the wallet, and how a [deploy](/reference/glossary/#deploy) moves from signature to finalization.

## Indexing Path

<Diagram name="data-pipeline" caption="Arrows show who makes each request. The Rust Indexer reads an observer for blocks and can poll validators separately for pending deploys." />

### From the Observer to PostgreSQL

1. The [node client](https://github.com/asi-alliance/asi-chain-indexer/blob/5ebc8b887d947ad92e6443cb59cb2db361b1bd32/crates/indexer/src/node/mod.rs#L245-L355) asks the observer for the last finalized block and reads ranges of heights over gRPC. It can check whether a block body is available over HTTP.
2. The [sync loop](https://github.com/asi-alliance/asi-chain-indexer/blob/5ebc8b887d947ad92e6443cb59cb2db361b1bd32/crates/indexer/src/sync.rs#L414-L590) can fetch blocks ahead of time. The writer saves a **cursor** in PostgreSQL after completing each height. It resumes there after a restart. Several blocks can share a height. The block hash identifies each one, and `block_parents` records the ordered parent links.
3. [Hasura](/reference/glossary/#hasura) serves indexed history from PostgreSQL over GraphQL. Explorer reads [sync status](/architecture/component-diagrams/explorer/#indexer-status) separately through its HTTP proxy.

### What the Intervals Control

These [default settings](https://github.com/asi-alliance/asi-chain-indexer/blob/5ebc8b887d947ad92e6443cb59cb2db361b1bd32/crates/indexer/src/config.rs#L117-L130) apply to separate tasks.

| Task | Default behavior |
|---|---|
| [Block sync](https://github.com/asi-alliance/asi-chain-indexer/blob/5ebc8b887d947ad92e6443cb59cb2db361b1bd32/crates/indexer/src/main.rs#L274-L370) | The writer waits `SYNC_INTERVAL` (5 seconds) after each cycle. Processing time adds to that interval. |
| Validator maintenance | The writer [refreshes validator data](https://github.com/asi-alliance/asi-chain-indexer/blob/5ebc8b887d947ad92e6443cb59cb2db361b1bd32/crates/indexer/src/tasks.rs#L227-L263) when the cursor changes or after `MAINTENANCE_INTERVAL` (60 seconds) while idle. |
| [Pending deploys](https://github.com/asi-alliance/asi-chain-indexer/blob/5ebc8b887d947ad92e6443cb59cb2db361b1bd32/crates/indexer/src/tasks.rs#L305-L391) | Polling is off by default. With `PENDING_DEPLOYS_NODES` set, the Indexer polls the listed validators over gRPC and merges their local snapshots. `PENDING_DEPLOYS_INTERVAL` defaults to 1 second. |
| [Network metrics](https://github.com/asi-alliance/asi-chain-indexer/blob/5ebc8b887d947ad92e6443cb59cb2db361b1bd32/docker-compose.yml#L118-L150) | In the Compose stack, the separate `metrics-cron` service refreshes the network aggregates at startup and every 3 minutes. |

### Interpreting Transfer History

By default the writer reads replay reports to verify native transfers during indexing. With [replay workers](https://github.com/asi-alliance/asi-chain-indexer/blob/5ebc8b887d947ad92e6443cb59cb2db361b1bd32/docs/configuration.md#durable-transfer-replay) enabled, the writer saves a replay job with each non-genesis block. The cursor can catch up while transfer jobs are still pending. Check `transfer_replay` in `GET /status` for unfinished work.

With `ENABLE_ASI_TRANSFER_EXTRACTION=false`, the Indexer can record a recognized transfer request from the deploy source as `unverified`. Check the execution result and finality before treating the funds as received.

## Deploy Lifecycle

A deploy passes through separate states. Each one is visible through a different node endpoint, and a successful response at one step does not guarantee the next state.

<Diagram name="deploy-lifecycle" caption="The states of a deploy from signature to finalization, and what moves it to the next one." />

| State | What it means | Where to look |
|---|---|---|
| Pending | The node accepted the deploy and holds it in its local queue. [Observers](/reference/glossary/#observer) always answer with an empty list | `GET /api/pending-deploys` |
| In a block | A validator included the deploy, executed its [Rholang](/reference/glossary/#rholang) and signed the block | `GET /api/deploy/{deploy_id}` |
| Finalized | The block that holds the deploy is finalized. A finalized block can still drop the effects of one of its deploys, and `deploy-finalization-status` shows that per deploy | `GET /api/is-finalized/{hash}`, `GET /api/deploy-finalization-status/{sig}` |

A validator creates a block when its proposer triggers and both the synchrony and the height constraints hold. By default the heartbeat proposer checks every 3 seconds. Peers that receive the block validate it before adding it to their [DAG](/reference/glossary/#dag).

A block can finalize while some of its deploys have their effects dropped during state merge. Poll `deploy-finalization-status` with the deploy signature rather than the block hash alone.

`GET /api/deploy/{deploy_id}` returns 404 while no block known to the node contains the deploy, so a 404 right after submission does not mean the deploy was lost.

A successful API response or an indexed row alone does not prove a successful, finalized token transfer.

## Node and GraphQL

Read these from the node:

- The balance of an address through `GET /api/balance/{address}`, or with a Rholang query through `POST /api/explore-deploy`
- Deploy status and finalization through `/api/deploy/{deploy_id}`, `/api/pending-deploys`, `/api/is-finalized/{hash}` and `/api/deploy-finalization-status/{sig}`
- Blocks, the validators and the epoch through `/api/last-finalized-block`, `/api/blocks`, `/api/validators` and `/api/epoch`

Read these from the indexer through Hasura [GraphQL](/reference/glossary/#graphql):

- The transaction history of an address
- Block and transfer lists and network statistics

The wallet reads balances through the SDK from the node, and its history from GraphQL.

## Next Steps

<CardGrid columns="2">
<DocCard title="Sequence Diagrams" href="/architecture/sequence-diagrams/">Interaction flows between the wallet and the nodes</DocCard>
<DocCard title="Component Diagrams" href="/architecture/component-diagrams/">Node, explorer and wallet components</DocCard>
</CardGrid>
