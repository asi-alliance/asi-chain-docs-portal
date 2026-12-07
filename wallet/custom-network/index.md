# Custom Network Connection

The ASI Wallet at [wallet.testnet.asichain.io](https://wallet.testnet.asichain.io) comes with one built-in network, ASI Chain Testnet. To use the wallet with your own node, such as a local observer or a private shard, add a custom network on the **Network Settings** page of the [ASI Wallet](/wallet/usage/#network-settings). The Testnet addresses are listed on the [Network Endpoints](/reference/endpoints/) page.

You need a running node. To start one, see [Run an Observer](/nodes/observer/).

## Open the Form

<Steps>

### Unlock the Wallet

Open the wallet and unlock it. If you have no wallet yet, see [Create a Wallet](/wallet/usage/#create-a-wallet).

### Open Network Settings

Choose **Network Settings** in the menu.

### Find the Form

The **Custom Network Configuration** card holds the form. The **Existing Custom Networks** card below it lists the networks you have saved.

</Steps>

ASI Chain Testnet is built into the wallet. It is not listed on this page and cannot be edited or deleted here. You select it in the network selector in the header, next to the connection status.

![The Custom Network Configuration form filled in with the Local Node values and the Direct Links block under the fields.](/images/wallet/custom-network-form.light.webp){.light-only width=648 height=1263}
![The Custom Network Configuration form filled in with the Local Node values and the Direct Links block under the fields.](/images/wallet/custom-network-form.dark.webp){.dark-only width=648 height=1263}

## Form Fields

- **Network Name** is the label shown in the network selector. It cannot be empty and must differ, ignoring case, from the name of every other network, including ASI Chain Testnet.
- **Node API Profile** tells the wallet which node implementation answers on the URLs below. The list offers `Rust node` and `Scala node`. ASI:Chain Testnet runs on Rust nodes, and a node started by following [Run an Observer](/nodes/observer/) is a Rust node, so choose `Rust node`.
- **Native token decimals** is the number of decimal places of the network's token, from 0 to 18. The form starts with 8, so set it to 18 for ASI:Chain Testnet and for any node that uses 18 decimals. A private shard uses the value of its `--native-token-decimals` flag (see [Set Up a Private Shard](/nodes/private-shard/)). The field reports `Native token decimals must be an integer from 0 to 18.` for anything else.
- **Validator URL** is where the wallet sends deploys and transfers.
- **Read-only URL** is where the wallet sends read queries, such as balances, deploy status and blocks. There is no fallback to the validator URL, so enter the same address again if one node serves both.
- **Indexer URL** is the GraphQL endpoint the wallet reads transaction history from. The field cannot be left empty, and without a working indexer the Transactions page has no history to show. If you have no indexer of your own, you can enter the Testnet indexer address from [Network Endpoints](/reference/endpoints/). The history then shows Testnet data, not your node's.

The optional **Service URLs** block has three fields. **Bridge Backend URL** is the address of the Bridge backend for this network. **Explorer URL** and **Faucet URL** are links to your own explorer and faucet. When you fill in the last two, the menu shows **Explorer** and **Faucet** entries for this network.

Each URL must use `http` or `https` and contain a host. Do not add a path such as `/api`, because the wallet appends `/api/...` to the address itself. The **Direct Links** block under the fields lists the filled URLs as links, so you can open each one in a new tab.

**Save Custom Network** checks every field and shows an error next to each one that fails, for example:

- `Network name is required.`
- `Validator URL: URL must use http or https protocol`

After a successful save the form is cleared. **Clear form** does the same at any time and restores the default profile.

## Switch to the Network

After saving, the network appears in the **Existing Custom Networks** card and in the selector in the header. Saving does not switch to it, so pick it in the selector. The card of each saved network has **Edit network** and **Delete network** buttons.

The header then shows `Connected` or `Disconnected`. The wallet checks the Read-only URL with `GET <read-only-url>/api/status` when you switch and then every 60 seconds.

The networks are stored in the browser together with your wallets. Clearing the browser data removes them, and the form has to be filled in again.

## Local Node

For a node on your own machine, the values depend on the ports the node publishes. A Rust observer started by [Run an Observer](/nodes/observer/) answers on port `40403`, and so does a node started in developer mode, which answers reads and writes on one HTTP API. On that port the form looks like this.

| Field | Value |
| --- | --- |
| Network Name | `Local Node` |
| Node API Profile | `Rust node` |
| Native token decimals | `18` for a node with 18 decimals, otherwise the value your node was started with |
| Validator URL | `http://localhost:40403` |
| Read-only URL | `http://localhost:40403` |
| Indexer URL | `http://localhost:8080/v1/graphql` |

An observer is read-only and rejects deploys. For transfers and deploys, point **Validator URL** at a node that accepts them.

If balances do not load, the node may be a validator that refuses balance queries (the error is `readonly_node_required`). In that case, set Read-only URL to a read-only node, for example the one from [Set Up a Private Shard](/nodes/private-shard/#start-a-read-only-node) on port `40453`.

Check the node before you save the network.

```bash
curl -4 http://localhost:40403/api/status
```

A running node answers with JSON that contains its `version`. If the command fails, the wallet will not connect either. In Windows PowerShell, use `curl.exe` instead of `curl`.

The hosted wallet runs on HTTPS, and Chrome asks you for permission before it lets a public site reach `localhost`. Without that permission the requests fail with `Permission was denied for this request to access the loopback address space`, and the header shows `Disconnected`. Allow access to the local network for the wallet site in the browser, or run the wallet yourself (see [Run the Wallet Yourself](#run-the-wallet-yourself)).

The node must also answer the browser's CORS preflight. The Rust node allows any origin by default. If you put a proxy in front of the node, make sure it passes the node's CORS headers through.

## Remote Node

The hosted wallet is served over HTTPS, so the browser blocks every `http://` address except `localhost`. The console reports `Mixed Content ... This request has been blocked`, and the header shows `Disconnected`. A node on another machine therefore needs an HTTPS front, for example nginx with a certificate for its domain.

```nginx
server {
    listen 443 ssl;
    server_name node.example.com;

    ssl_certificate     /etc/nginx/certs/fullchain.pem;
    ssl_certificate_key /etc/nginx/certs/privkey.pem;

    location /api/ {
        proxy_pass http://127.0.0.1:40403;
        proxy_set_header Host $host;
    }
}
```

`proxy_pass` has no path after the port, so nginx forwards the request path unchanged and `/api/status` reaches the node as `/api/status`.

With `proxy_pass http://127.0.0.1:40403/;` nginx would cut the `/api/` prefix, so the node would receive `/deploy` instead of `/api/deploy` and answer 404.

The status check would still pass, because the node also serves `/status`, and the header would show `Connected` while deploys and queries fail.

Then fill in the form with the domain only.

| Field | Value |
| --- | --- |
| Validator URL | `https://node.example.com` |
| Read-only URL | `https://node.example.com` |
| Indexer URL | `https://indexer.example.com/v1/graphql` |

Only expose the HTTP API port through the proxy. The gRPC and admin ports (`40401`, `40402` and `40405` by default) stay private.

## Troubleshooting

When the header shows `Disconnected`, open the browser console on the wallet page and look at the first error.

- `Mixed Content` means a URL starts with `http://` on a host other than `localhost`. Use an HTTPS front, as in the section above.
- `blocked by CORS policy: No 'Access-Control-Allow-Origin' header` means the node or the proxy in front of it does not send CORS headers.
- `Permission was denied for this request to access the loopback address space` means the browser has not been allowed to reach `localhost` from the wallet site.
- `404` on `/api/deploy` or `/api/explore-deploy` behind a proxy, while the header shows `Connected`, usually means that `proxy_pass` cuts the `/api/` prefix.
- A timeout means the host or port is unreachable from your machine. Test the Read-only URL, which the header checks, with `curl -4 <read-only-url>/api/status`, and the Validator URL the same way.

## Run the Wallet Yourself

A wallet served from `http://localhost:3000` talks to nodes on `localhost` without the mixed content and local network prompts.

The wallet reads its built-in networks from the `NETWORKS` variable at build time, and the build fails without it. Follow the Local Development steps in the wallet repository, [github.com/asi-alliance/asi-chain-wallet](https://github.com/asi-alliance/asi-chain-wallet/blob/dev/README.md#local-development), and fill `NETWORKS` in `.env` before `npm start`. The format of `NETWORKS` is described in [CONFIGURATION.md](https://github.com/asi-alliance/asi-chain-wallet/blob/dev/CONFIGURATION.md).

The published Docker image always serves the networks it was built with, so your own configuration needs your own image.

## Next Steps

<CardGrid columns="2">
<DocCard title="Run an Observer" href="/nodes/observer/">Start a node that the wallet can connect to</DocCard>
<DocCard title="Run a Validator" href="/nodes/validator/">Prepare a Rust validator node</DocCard>
<DocCard title="ASI Block Explorer" href="/explorer/usage/">Look up blocks and transactions</DocCard>
<DocCard title="Frequently Asked Questions" href="/help/faq/">Answers to common questions about accounts, tokens and nodes</DocCard>
</CardGrid>
