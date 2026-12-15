"""Bake the zen homepage from template + a /999/verify snapshot. Usage: build.py <verify.json> <out.html>"""
import json,sys,datetime,random
v=json.load(open(sys.argv[1])); t=open(__import__('os').path.join(__import__('os').path.dirname(__file__),'template.html')).read()
n=v['canonical_entries']; head=v['head']; hrs=v.get('chain_staleness_hours') or 0; last=v['last_seal']
rnd=random.Random(head)
li=''.join(f'<li style="--c:var(--s{rnd.randint(1,6)});--t:{0.5+rnd.random()*1.6:.2f}"></li>' for _ in range(n))
d=datetime.datetime.fromisoformat(last.replace('Z','+00:00'))
gaplabel=f'{int(hrs//24)} days<br>no new layer<br>since {d.day} {d:%b}'
t=(t.replace('<!--JSONLD-->',open(__import__('os').path.join(__import__('os').path.dirname(__file__),'jsonld.html')).read())
    .replace('<!--STRATA-->',li).replace('<!--N-->',str(n)).replace('<!--OTH-->',str(v['file_population']['noncanonical_entries'])).replace('<!--TOTAL-->',str(v['file_population']['total_lines'])).replace('<!--VSTATE-->',str(v.get('verification_state','unknown')).lower()).replace('<!--HEAD-->','head '+head.replace('sha256:','')[:8]).replace('<!--GAPLABEL-->',gaplabel)
    .replace('<div class="gap" id="gap">',f'<div class="gap" id="gap" style="--gap:{min(32,4+hrs/24):.1f}%">')
    .replace('<!--BAKED-->',json.dumps({'n':n,'head':head,'hours':hrs,'last':last,'observed':v.get('verified_at')})))
open(sys.argv[2],'w').write(t); print('baked',n,head[:15],f'{hrs:.1f}h',len(t),'bytes')
