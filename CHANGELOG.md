# Changelog

## 0.3.0

- Reserve space at construction with `initialCapacity` independently of the retention limit.
- Remove the first matching item with `delete` or a synchronous `deleteWhere` predicate.
- Verify Deno imports against the packed npm artifact and add comparative benchmarks.

## 0.2.0

- Construct from finite synchronous iterables, including sets, generators and typed arrays. JavaScript now consumes iterable inputs previously treated as empty.
- Iterate over shallow snapshots with `values()`, for-of and spread.
- Replace a value in place with `replaceAt` and rotate in either direction with `rotate`.

## 0.1.1

- Added links to the npm version, CI status and license in the README.
- Updated the release workflow to use npm Trusted Publishing for every release tag.

## 0.1.0 — 2026-12-12

- Independent package with a shared CommonJS and ESM constructor and bundled generic declarations.
- Correct logical indexing and slot cleanup for negative and wrapped removals and splice.
- Enforce retention capacity from construction onward, clamp oversized deletion counts, and validate irregular arguments.
- Added an API reference, migration guide, independent CI configuration, and reproducible packed-consumer checks.
