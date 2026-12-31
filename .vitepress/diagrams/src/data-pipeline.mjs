// Shown in the "Indexing Path" section of architecture/data-flow/index.md.
export default {
  kind: 'flow',
  title: 'How Explorer reads chain data',
  desc: 'The Rust Indexer reads blocks from an observer using gRPC and HTTP. It can also poll validators for pending deploys over gRPC. It writes to PostgreSQL. Hasura queries PostgreSQL for Explorer and the wallet. Explorer requests status over HTTP from the Indexer. The wallet also reads the observer directly.',
  legend: true,
  opts: { colGaps: [102, 102], rowGaps: [56, 56], labelWrap: 12 },
  nodes: [
    { id: 'validators', label: 'Validators', sub: 'Pending deploys', kind: 'chain', col: 1, row: 0 },
    { id: 'node', label: 'Observer', kind: 'chain', col: 0, row: 1 },
    { id: 'indexer', label: 'Rust Indexer', col: 1, row: 1 },
    { id: 'db', label: 'PostgreSQL', kind: 'store', col: 2, row: 1 },
    { id: 'wallet', label: 'Wallet / SDK', col: 0, row: 2 },
    { id: 'explorer', label: 'Explorer frontend', col: 1, row: 2, wrap: 10 },
    { id: 'hasura', label: 'Hasura GraphQL', col: 2, row: 2, wrap: 8 },
  ],
  edges: [
    { from: 'indexer', to: 'validators', label: 'Optional gRPC', style: 'dashed' },
    { from: 'indexer', to: 'node', label: 'gRPC / HTTP' },
    { from: 'indexer', to: 'db', label: 'writes' },
    { from: 'hasura', to: 'db', label: 'reads' },
    { from: 'explorer', to: 'hasura', label: 'GraphQL' },
    { from: 'explorer', to: 'indexer', label: 'HTTP' },
    { from: 'wallet', to: 'hasura', label: 'GraphQL', via: [[0, 2.6], [2, 2.6]] },
    { from: 'wallet', to: 'node', label: 'HTTP' },
  ],
  narrow: {
    opts: { colGaps: [70], rowGaps: [55, 42, 42, 42], labelWrap: 9, wrap: 10 },
    nodes: {
      validators: { col: 1, row: 0 },
      node: { col: 0, row: 1 }, indexer: { col: 1, row: 1 },
      db: { col: 1, row: 2 },
      wallet: { col: 0, row: 3 }, hasura: { col: 1, row: 3 },
      explorer: { col: 1, row: 4 },
    },
    edges: {
      'wallet>node': { labelAt: [0, 2] },
      'wallet>hasura': {},
      'explorer>indexer': { via: [[1.55, 4], [1.55, 1]] },
    },
  },
};
