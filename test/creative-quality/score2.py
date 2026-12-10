"""Score true historical A/B pairs and a separate unfamiliar-task set."""
from pathlib import Path
import json,sys
p=Path(sys.argv[1]);r=json.loads(Path(sys.argv[2]).read_text());key={x['name']:x['variant'] for x in json.loads((p/'round2-key.json').read_text())};pairs={x['id']:{s:key[f] for s,f in zip('AB',x['files'])} for x in json.loads((p/'blind/pairs.json').read_text())};weights=dict(novelty=25,impact=20,integration=20,composition=15,detail=10,clarity=10)
def score(x):
 assert set(x['scores'])==set(weights) and all(type(v) is int and 1<=v<=5 for v in x['scores'].values())
 assert type(x['factError']) is bool
 return sum(x['scores'][k]*v/5 for k,v in weights.items())
assert len(r['rows'])==4 and {x['id'] for x in r['rows']}==set(pairs)
assert len(r['singles'])==6 and {x['id'] for x in r['singles']}=={x['id'] for x in json.loads((p/'blind/singles.json').read_text())}
rows=[];wins={'prior':0,'revised':0,'tie':0};singles=[];flags=[]
for x in r['rows']:
 assert len(x['works'])==2 and {w['side'] for w in x['works']}=={'A','B'}
 assert x['preferred'] in ('A','B','tie') and x['reason'].strip()
 scores={pairs[x['id']][w['side']]:score(w) for w in x['works']}
 pref='tie' if x['preferred']=='tie' else pairs[x['id']][x['preferred']]
 wins[pref]+=1
 rows.append({'theme':x['id'],'scores':scores,'preferred':pref,'reason':x['reason']})
 flags.extend((x['id'],pairs[x['id']][w['side']]) for w in x['works'] if w['factError'])
for x in r['singles']:
 assert x['reason'].strip()
 singles.append({'theme':x['id'],'score':score(x),'reason':x['reason']})
 flags.extend([(x['id'],'unfamiliar')] if x['factError'] else [])
means={k:sum(x['scores'][k] for x in rows)/4 for k in ['prior','revised']}
means['unfamiliar']=sum(x['score'] for x in singles)/6
means['all_new']=(sum(x['scores']['revised'] for x in rows)+sum(x['score'] for x in singles))/10
gate='NOT_PASSED' if means['all_new']<80 or min([x['scores']['revised'] for x in rows]+[x['score'] for x in singles])<60 else 'AI_THRESHOLD_PASSED_HUMAN_REVIEW_PENDING'
print(json.dumps({'scope':'separate Codex session, paired original archived first-round expressive works and current revised works; six new themes singly rated; same author; not a human panel','weights':weights,'means':means,'wins':wins,'rows':rows,'singles':singles,'reviewerFactFlags':flags,'gate':gate},indent=2))
