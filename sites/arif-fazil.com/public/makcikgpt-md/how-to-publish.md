# How to publish an article on MakcikGPT

**Audience:** any agent or human adding or editing an article. Read this before touching a file.
**Last verified:** 2026-11-27 · every path below was probed live that day.

## 0. The one rule that prevents the most damage

The site is **static**, served by Caddy from `/var/www/html/arif`. A deploy runs
`rsync -ac --delete` from the repo build output. That means:

> Anything you write directly into the webroot and do not also put in the repo
> **will be deleted on the next deploy**, and the build will not warn you.

Write to the repo, build, then copy. Or write both — but never only the webroot.

## 1. Where things actually are

| What | Path |
|---|---|
| Live docroot | `/var/www/html/arif` (**not** `/var/www/html`) |
| Repo | `/root/arif-fazil.com` (branch `site/earth-clarity`) |
| Repo web root | `sites/arif-fazil.com/public` |
| Article source (canonical) | `sites/arif-fazil.com/src/data/makcikgpt/<slug>.ts` |
| Discovery | `sites/arif-fazil.com/src/data/essays.json` |
| Presentation | `sites/arif-fazil.com/src/data/makcikgpt/meta.presentation.json` |
| Root indexes (served) | `/var/www/html/sitemap.xml`, `/var/www/html/llms.txt` (root, **not** `/arif/`) |

## 2. Add an article — the five edits

1. `<slug>.ts` in `src/data/makcikgpt/`:
   ```ts
   import type { ArticleContent } from './types';
   const content: ArticleContent = { slug: '<slug>', html: `<h2>...</h2>` };
   export default content;
   ```
2. `essays.json` — append an entry with `id`, `title`, `date`, `lang`, `series`, `tags`, `dest`,
   `seal`, `provenance_status`, `version_lineage`, `claim_register`.
3. `meta.presentation.json` — key `<slug>`, value `{subtitle, domain, excerpt}`.
4. Run the generators, in this order:
   ```bash
   node scripts/generate-makcik-meta.cjs
   node scripts/generate-makcik-index.cjs
   node scripts/generate-md-mirrors.cjs
   node scripts/generate-agent-shells.cjs
   ```
5. Copy the build output to the live root:
   ```bash
   cp public/world/makcikgpt/<slug>/index.html /var/www/html/arif/world/makcikgpt/<slug>/
   cp public/makcikgpt-md/<slug>.md   /var/www/html/arif/makcikgpt-md/
   cp public/makcikgpt-md/<slug>.html /var/www/html/arif/makcikgpt-md/
   cp public/world/makcikgpt/index.html /var/www/html/arif/world/makcikgpt/index.html
   ```

## 3. The gate that will stop you

`generate-makcik-meta.cjs` fails closed with:

```
MAKCIK PARITY FAIL — essays.json ↔ meta.presentation.json slug sets differ
  in essays.json, missing presentation: ['<slug>']
```

That is not a bug. It means you skipped step 3. Fix the file, do not bypass the gate.

## 4. Before you call it done

```bash
curl -s -o /dev/null -w '%{http_code}\n' https://arif-fazil.com/world/makcikgpt/<slug>
curl -s https://arif-fazil.com/world/makcikgpt/ | grep -c '<slug>'      # hub listing
curl -s https://arif-fazil.com/sitemap.xml | grep -c '<slug>'
sha256sum /var/www/html/arif/world/makcikgpt/<slug>/index.html \
          /root/arif-fazil.com/sites/arif-fazil.com/public/world/makcikgpt/<slug>/index.html
```

All four: 200, non-zero, non-zero, equal hashes. If the hashes differ, live and repo have drifted —
next deploy will revert one of them.

## 5. Truth discipline (non-negotiable)

- `seal: "0"` until the article is actually sealed. Never write 999 to look finished.
- Tag every claim: `OBS` observed · `DER` derived · `INT` interpretation · `HYP` hypothesis.
- Unread references get `[SEMAK]` and stay in the reference log.
- If a claim cannot lose, it is not a claim. Give it a falsifier and a dated review.
- AI-assisted drafts carry a provenance line. Do not let a machine draft stand as the human's words.

## 6. Do not touch

`genesis-statement.json` / `.sig` · `/999` chain · floor semantics (F8/F10/F12) · the `agy` hold ·
anything under `/000` that is signed. Those are sovereign decisions, not editorial ones.

## 7. Known traps (each one cost someone an hour)

| Trap | Symptom | Fix |
|---|---|---|
| Editing `/var/www/html` | Page unchanged live | Live root is `/var/www/html/arif` |
| Hand-writing the hub | Card appears, vanishes next build | Panels live in `generate-agent-shells.cjs` |
| Editing `arif/llms.txt` | Content never served | Served file is `/var/www/html/llms.txt` |
| Assuming one docroot | Edit lands, page unchanged | `/human` is served from `/var/www/html` (split-root); everything else from `/var/www/html/arif`. Check the Caddyfile `handle` block before editing. |
| Trusting `grep` on one copy | "It's there" but 404 | Check which file the URL resolves to (hash compare) |
| Deploying with a dirty tree | Other lanes' work ships | `git status` first; park foreign files |
| Same word, two counters | Numbers "conflict" | Check namespaces before calling a conflict (see `/000/counters.json`) |

Contact point for corrections: file a receipt under `/root/forge_work/receipts/` and link it here.
