# Contributing

Use a current patched Node.js 22, 24, or 26 release. Development tools are pinned in the npm lockfile.

```sh
npm ci --ignore-scripts
npm run lint
npm run format:check
npm test
npm run test:types
npm run verify:package
npm run test:pack
npm run bench
```

The package checks create temporary consumers outside the tree and install a freshly packed artifact. The browser check builds a browser-targeted bundle. Set `RINGDEQUE_CHROMIUM` to an installed Chromium executable to run the bundle in Chromium, and `RINGDEQUE_COEXIST=1` to also install Denque 2.1.0 in the temporary runtime consumer and check that both packages coexist.

Property test failures show a seed and replay path. Set `RINGDEQUE_FC_PATH` to the reported path and run the affected capacity test directly, for example `node --test --test-name-pattern='capacity 3$' test/model.test.cjs`. Each capacity has a fixed seed of 1739 plus the capacity.

To compare performance with the original implementation, pass the pristine Denque 2.1.0 `index.js` path to `npm run bench -- /absolute/path/to/index.js`. Workload sizes, environment, checksums, samples and medians are emitted as JSON lines. Run benchmarks on an otherwise idle machine.

## Owner release review

1. Resolve the provisional name, brand and owner support identity. Review the exact source revision and notices with the final tarball.
2. Run the validation commands on a clean checkout, review CI and advisories, and record the verified artifact checksum.
3. Secure the npm account with a passkey or two-factor authentication and confirm access to the intended repository and workflow. Verify current npm CLI, runner and provider requirements. See [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers/).
4. After release approval, create the unscoped public package by publishing the reviewed tarball from the owner's authenticated account, or use staged publishing and approve it with 2FA. See [Creating and publishing unscoped public packages](https://docs.npmjs.com/creating-and-publishing-unscoped-public-packages/).
5. In the package settings, add the trusted publisher for the intended repository and workflow. Review OIDC permissions and provenance, complete the first successful trusted publish within two days of configuration, and review token restrictions. See [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers/).
6. After the owner publishes, verify the public metadata, integrity and installed behavior from the registry.
