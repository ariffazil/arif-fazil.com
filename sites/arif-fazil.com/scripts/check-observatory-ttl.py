"""Fitness check: the Observatory's freshness TTL must cover the publisher's real cadence.
Fails when the page would call a healthy, on-schedule snapshot STALE.  Usage: test_ttl_matches_cadence.py <observatory.js>"""
import re,subprocess,sys
js=open(sys.argv[1]).read()
cron=subprocess.run(['crontab','-l'],capture_output=True,text=True).stdout
line=next(l for l in cron.splitlines() if 'emit_observatory_snapshot' in l and not l.lstrip().startswith('#'))
m=re.match(r'\*/(\d+)\s',line); cadence_ms=int(m.group(1))*60_000
fr=re.search(r'const snapshotFreshness = \(data\) => \{.*?Date\.now\(\) - timestamp < ([A-Z_\d]+) \?',js,re.S).group(1)
fresh_ms=int(fr) if fr.isdigit() else int(re.search(fr+r'\s*=\s*([\d_]+)',js).group(1).replace('_',''))
print(f'cron cadence={cadence_ms//1000}s  stale-banner ttl={fresh_ms//1000}s')
bad=['stale-banner ttl'] if fresh_ms<=cadence_ms else []
print('FAIL: '+', '.join(bad)+' <= cadence -> on-schedule data shown as STALE' if bad else 'PASS'); sys.exit(1 if bad else 0)
