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

## Owner release checklist

The release workflow runs on pushed `v*` tags in `nullm0nk/ringdeque`. The tagged commit must be on main and the tag must match the stable version in package.json. GitHub runs the full integration matrix, packs once in the release job, checks that tarball with the package, type and runtime consumers, and passes it to the npm environment. To rehearse locally, run `GITHUB_REF_NAME=v0.1.0 npm run check:release` with the current version. The verified file is `dist/ringdeque.tgz`.

### First release

1. Confirm the public name and support details. Review the notices, changelog, CI, advisories and tarball. Push main and wait for the integration workflow to pass.
2. Enable npm account 2FA. In GitHub Settings → Environments, create `npm` and allow deployment tags matching `v*`. Restrict creation of release tags to trusted maintainers using repository rulesets.
3. Create a short-lived npm granular token with Packages and scopes set to Read and write (stage only). Select all packages because the new name has no package entry yet. Leave organization permissions unset. Store the token as the GitHub **environment secret** `NPM_TOKEN` in `npm`. [npm token permissions](https://docs.npmjs.com/getting-started/working_with_tokens/)
4. From the verified main commit run `git tag -a v0.1.0 -m "RingDeque 0.1.0"` and `git push origin v0.1.0`. This triggers public registry activity. npm creates a public `0.0.0-stage` placeholder for a new name. The real release awaits approval. [npm staged publishing](https://docs.npmjs.com/staged-publishing/)
5. In npm account settings → Staged Packages, verify the name, version, latest tag and shasum against the GitHub staging log. Approve with 2FA. Confirm with `npm view ringdeque@0.1.0 version dist.integrity`. Revoke the temporary token and remove the GitHub secret.

### Later releases

1. When ready for the next release, open the npm package settings → Trusted Publisher → GitHub Actions. Enter owner `nullm0nk`, repository `ringdeque`, workflow filename `publish.yml` and environment `npm`. Allow direct publishing. Separate dist-tag management permission is unnecessary. The first successful trusted publish must occur within two days of configuration. Recreate expired configurations. [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers/)
2. Commit the changelog, start from clean main, and run `npm version patch` or `npm version minor` to create the version commit and tag. Push main first and then push the exact generated tag, for example `git push origin v0.1.1`. Later tags publish directly via OIDC. Verify the published integrity against the release log.
3. If a run fails, inspect npm for an existing stage or published version before retrying. Re-run failed jobs after fixing environment configuration. Published name/version pairs cannot be reused.
