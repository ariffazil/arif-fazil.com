# DEPLOY.md — arif-fazil.com Constellation Deploy Runbook

> **One rule:** Build in `/root/arif-fazil.com` (or organ repo), deploy **additively without Caddy reload**, then verify **origin SHA-256 parity + headless Chrome render**.

## Non-Negotiable Safety Boundaries

1. **NEVER run whole `make deploy`, `caddy reload`, or `systemctl reload caddy`** unless F13 explicitly orders a Caddy routing change (`T3 HOLD`).
2. **NEVER run `rsync --delete`** without running `python3 scripts/web-zen/web_zen.py orphan --src ... --dest ...` first (`scripts/sync-serving-roots.sh` is safe-additive by default unless `--allow-delete` is passed).
3. **NEVER write receipts, `.env`, or internal scratch files inside `/root/arif-fazil.com`** — write Lane B receipts under `/root/forge_work/receipts/`.
4. **Canonical repo:** `/root/arif-fazil.com` (NOT `/var/www/html`, NOT `/root/arif-sites`).

---

## Serving Topology (Caddy-Measured)

| Surface | Canonical Source | Caddy-Served Webroot |
|---|---|---|
| React SPA (`/`, `/about`, `/work/`, `/facts`, `/doctrine`, `/missions`) | `/root/arif-fazil.com/sites/arif-fazil.com/src/` | `/var/www/html/arif/` (`index.html` + `assets/`) |
| Root-static discovery (`/llms.txt`, `/robots.txt`, `/missions.json`, `/rsl.xml`) | `/root/arif-fazil.com/sites/arif-fazil.com/public/` | `/var/www/html/` (mirror in `/var/www/html/arif/`) |
| Split-root families (`/institution/`, `/human/`, `/laws/`, `/connect/`, `/earth/**`) | `/root/arif-fazil.com/sites/arif-fazil.com/public/` | `/var/www/html/<family>/` (note `/earth/` also mirrored in `/var/www/html/arif/earth/`) |
| Static root subtrees (`/000/`, `/999/`, `/verify/`) | `/root/arif-fazil.com/sites/arif-fazil.com/public/` | `/var/www/html/arif/{000,999}/` |
| GEOX (`geox.arif-fazil.com`) | `/root/arif-fazil.com/sites/geox.arif-fazil.com/` + `/root/GEOX/` | `/var/www/html/geox/` (+ API `:8081`) |
| WELL (`well.arif-fazil.com`) | `/root/WELL/index.html` | `/var/www/html/well/index.html` (+ `/health`, `/mcp` → `:18083`) |
| AAA Attention Cockpit (`aaa.arif-fazil.com`) | `/root/AAA/a2a-server/` | SSR reverse proxy → `127.0.0.1:3001` |

---

## Sanctioned Deploy Workflows

### 1. Pre-Flight Before Any Edit
```bash
cd /root/arif-fazil.com
python3 scripts/web-zen/web_zen.py doctor
```

### 2. React SPA Update (No Caddy Reload)
```bash
cd /root/arif-fazil.com/sites/arif-fazil.com
npm run build
# Additive sync ONLY (preserves live-referenced chunk hashes + overlays)
rsync -av --update dist/index.html /var/www/html/arif/index.html
rsync -av --update dist/assets/ /var/www/html/arif/assets/
```
> If only `/var/www/html/arif/assets/` updates without `/var/www/html/arif/index.html`, browsers request the old chunk hash. Always sync both.

### 3. Split-Root Static Pages (`/institution/`, `/earth/`, `/llms.txt`, `/999/`)
- Edit canonical source in `sites/arif-fazil.com/public/...` (and run `npm run build` if SPA data also changed).
- Sync split roots safely (additive default):
  ```bash
  bash /root/arif-fazil.com/scripts/sync-serving-roots.sh --verify-only
  ```
- When updating split files directly (`/institution/index.html`, `/llms.txt`, `/earth/*`), sync BOTH `/var/www/html/<rel>` AND `/var/www/html/arif/<rel>` so split-root handlers never drift.
- Exception: `/var/www/html/human/index.html` is the richer agent start-here document served by Caddy (`handle /human/* { root * /var/www/html }`); do not overwrite it with an empty SPA shell.

### 4. Organ Static Surface (`well.arif-fazil.com`)
```bash
cp -a /var/www/html/well/index.html /root/backups/well-index-$(date +%Y%m%dT%H%M%S).html
install -m 644 /root/WELL/index.html /var/www/html/well/index.html
```

---

## Mandatory Post-Deploy Verification (Reality Loop)

Never trust `HTTP 200` alone or Cloudflare edge cache alone (`max-age=300` / `CDN-Cache-Control`). Run the full origin + browser suite:

```bash
# 1. Origin SHA-256 parity (--resolve <host>:443:127.0.0.1) + split-root mirrors + organ APIs
python3 /root/arif-fazil.com/scripts/web-zen/web_zen.py parity

# 2. Headless system Chrome (/usr/bin/google-chrome --no-sandbox) desktop + mobile DOM/overflow check
python3 /root/arif-fazil.com/scripts/web-zen/web_zen.py browser

# 3. Single combined gate (sense + verify + parity + browser + ephemeral)
python3 /root/arif-fazil.com/scripts/web-zen/web_zen.py doctor --full
```

Also available for full site / route checks:
- Route preflight gate: `python3 /root/AAA/skills/arif-sites-ops/scripts/site-preflight.py --check /<route>/`
- Surface catalog check: `node /root/arif-fazil.com/scripts/verify-surfaces.cjs --base=https://arif-fazil.com`
- Served hash attribution: `python3 /root/arif-fazil.com/scripts/verify-served-state.py --url ... --source ...`

## Release identity — which commit is the public site serving? (2026-12-10)

`npm run build` ends by stamping `dist/index.html` with two meta tags: the source
commit, whether the tree was dirty, and the sha256 of every `/assets/*` file the
shell loads. A tree that was dirty when built is stamped `dirty=true`, and the
check below reads that as UNKNOWN — commit first, then build.

| Ask | Command | Exit |
|-----|---------|------|
| What is live? | `make verify-release-identity` | 0 MATCH · 1 FAIL · 2 UNKNOWN |
| Can the check fail? | `make verify-release-identity-selftest` | 0 iff all cases hold |
| From outside the VPS | GitHub Actions → *Release Identity* (dispatch) | same |
| After a deploy | `python3 scripts/verify-release-identity.py --expect-commit <full sha>` | 1 on lag or drift |

The stamp is a claim by the build pipeline. The deploy receipt is what proves it.

---

*DITEMPA BUKAN DIBERI — Forged, Not Given.*
*Updated: 2026-12-07. Canonical source: `/root/arif-fazil.com/DEPLOY.md`.*
