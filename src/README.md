# Evidence Atlas

**A local claim-to-evidence workbench for research handoffs.**

研究结论与文件之间的关联工作台。把支持、矛盾、背景材料与 SHA-256 指纹一起保存，导出可复核的研究交接材料。

## Use it

1. Launch the static app and click **载入演示项目**, or start with an empty project.
2. Add a claim. Add evidence files (up to 50 MB each); only metadata and hashes enter the project.
3. Select the claim, artifact and relation. Add a locator note such as a page, row, figure or seed.
4. Review missing evidence and contradictory links.
5. Export project JSON for resuming later, or Markdown for a human-readable handoff.
6. Re-select local files to compare their hashes, or import an older project into the comparison control.

## Data model

`version: 1`, `title`, `claims[]`, `artifacts[]`, `links[]`. Claims have `id,text`; artifacts have `id,name,size,sha256`; links have `claimId,artifactId,relation,note`. Relations: `supports`, `contradicts`, `context`. Duplicate relation triples, dangling references, invalid fingerprints and duplicate filenames are rejected.

Support coverage = claims with at least one supporting link / total claims. A contradicted claim may still have supporting evidence. Coverage is an organizational metric, **not confidence or proof**.

Same-name additions update the file fingerprint and preserve links. Rename files from different directories before adding them. Re-adding a changed file establishes a new baseline; use **复核本地文件** to test against the existing baseline instead. Comparison is by exact filename, so renames appear as remove + add.

## Engine API

```js
import { fingerprint, audit, markdown } from './core.mjs';
const hash = await fingerprint(new TextEncoder().encode('abc'));
// audit(project), markdown(project), compareManifest(oldProject, newProject)
```

## Limits

No automatic paper reading, DOI lookup, causal inference, experiment reruns, collaborative editing or cloud persistence. A file fingerprint proves byte equality, not authenticity. Exported notes and filenames can be sensitive. Changes stay in memory until exported.

## Development

In the main collection: `npm test && npm run build && npm start` from the root. In the standalone release, use the same commands. Requires Node 22+. The engine and browser UI are separate ES modules. MIT licensed.
