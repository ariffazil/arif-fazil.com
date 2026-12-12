# Deployment policy

VERSION CONTROL FIRST. LIVE TREE SECOND.

1. Patch `/root/arif-fazil.com` only.
2. `git commit` on `main` or a named branch.
3. `npm run build` in `sites/arif-fazil.com`.
4. `scripts/preflight-content-drift.sh dist /var/www/html/arif` (automatically wired into `scripts/deploy-site.sh` as blocking gate `preflight.content_drift` at the Final Pre-Mutation Barrier before webroot swap; subtracts overlay-preserved paths from `infra/runtime-overlays.json` and build-output extensions).
5. `web_zen.py orphan --src dist --dest /var/www/html/arif`.
6. If deletes listed: review. Do not `--delete` unless every delete is a hashed stale asset you recognize.
7. Default ship: `rsync -av` **without** `--delete`.
8. Snapshot first: `cp -a /var/www/html/arif /root/backups/www-html-arif-<ts>-pre-<reason>`.
9. Top-level Caddy roots (`/earth`, `/institution`, `/human`, `/llms.txt`, `/.well-known/agent.json`) are **not** always `/var/www/html/arif`. Copy those explicitly via `scripts/sync-serving-roots.sh`. Scar: WEB-001, split-roots 2026-08-25. `/human` without a static `index.html` in **both** `/var/www/html/human` and `/var/www/html/arif/human` falls through `@spa_routes` to the homepage shell.
10. **Do not run `make deploy` as a whole.** It calls `systemctl reload caddy` (T3 HOLD).
11. **Zero public `.md` leaks**: Never deploy `CLAUDE.md` or internal repo `README.md` files into `public/`, `dist/`, or `/var/www/html*`. Only `AGENTS.md` and `llms.txt` (`llms-full.txt`) are authorized public agent markdown contracts.
12. **5 WEALTH API servers (`klci`, `usdmyr`, `oil`, `gas`, `gold`)**: All 5 systemd units carry explicit `Environment=PYTHON_PATH=/root/WEALTH/.venv/bin/python3` (with `/root/venv -> /root/WEALTH/.venv` fallback) and must match `sites/arif-fazil.com/public/*/api/server.js` byte-for-byte.
13. Post-ship: `verify-surfaces.cjs --base=https://arif-fazil.com` (130/130 + 62/62 DTI) + `verify-pages.sh` (239/239) + `contract-verify.py` (includes `/klci/api/snapshot`).

Rollback: restore the snapshot; revert the git commit if source must match live.
