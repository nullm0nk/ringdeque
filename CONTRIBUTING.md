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
npm run test:deno
npm run bench
npm run bench:compare
```

The Deno test uses the pinned development binary and the installed tarball in manual node_modules mode with registry fetching disabled. The release check also runs this fixture. Use [the benchmark report](benchmark/RESULTS.md) to interpret the cross-library results.

The package checks create temporary consumers outside the tree and install a freshly packed artifact. The browser check builds a browser-targeted bundle. Set `RINGDEQUE_CHROMIUM` to an installed Chromium executable to run the bundle in Chromium, and `RINGDEQUE_COEXIST=1` to also install Denque 2.1.0 in the temporary runtime consumer and check that both packages coexist.

Property test failures show a seed and replay path. Set `RINGDEQUE_FC_PATH` to the reported path and run the affected capacity test directly, for example `node --test --test-name-pattern='capacity 3$' test/model.test.cjs`. Each capacity has a fixed seed of 1739 plus the capacity.

To compare performance with the original implementation, pass the pristine Denque 2.1.0 `index.js` path to `npm run bench -- /absolute/path/to/index.js`. Workload sizes, environment, checksums, samples and medians are emitted as JSON lines. Run benchmarks on an otherwise idle machine.

To reproduce the iteration and allocation experiments, extract the baseline with `git show v0.1.1:src/ringdeque.cjs > /tmp/ringdeque-011.cjs` and run `node benchmark/features.cjs /tmp/ringdeque-011.cjs`. Compare the release workloads with `npm run bench -- /tmp/ringdeque-011.cjs`.

## Owner release checklist

The release workflow runs on pushed `v*` tags in `nullm0nk/ringdeque`. The tagged commit must be on main and the tag must match the stable version in package.json. GitHub runs the full integration matrix, packs once in the release job, checks that tarball with the package, type and runtime consumers, and passes it to the npm environment. To rehearse locally, run `GITHUB_REF_NAME=v0.3.0 npm run check:release` with the current version. The verified file is `dist/ringdeque.tgz`.

1. Confirm the GitHub environment `npm` permits release tags. Under npm Trusted Publishing, configure GitHub Actions for `nullm0nk/ringdeque`, filename `publish.yml`, environment `npm`, with direct publishing enabled. A new configuration requires a successful publish within two days. [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers/)
2. Prepare the changelog and version together. If the version still needs updating, run `npm version patch --no-git-tag-version --ignore-scripts` for a patch release. Review and commit the manifest, lockfile, and changelog together.
3. Push main and wait for CI to pass. On the verified commit, create and push the matching tag. For example, run `git tag -a v0.3.0 -m "RingDeque 0.3.0"` followed by `git push origin v0.3.0`. Pushing the tag triggers a public npm release via OIDC.
4. Compare `npm view ringdeque@0.3.0 dist.integrity` for the released version with the release check log. If publishing fails, check whether the version is already live before retrying. Published versions cannot be reused.
