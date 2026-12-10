"""Aggregate a blinded review without pretending subjective ratings prove facts."""
import json,sys
from pathlib import Path
d=Path(sys.argv[1]);review=Path(sys.argv[2])
pairs=json.loads((d/'blind/pairs.json').read_text())
key=json.loads((d/'blind-key.json').read_text())
raw=json.loads(review.read_text())
identity={r['name']:r['variant'] for r in key}
mapping={p['id']:{s:identity[Path(f).stem] for s,f in zip('AB',p['files'])} for p in pairs}
weights={'novelty':25,'impact':20,'integration':20,'composition':15,'detail':10,'clarity':10}
rows=raw['rows']
assert len(rows)==len(mapping) and {r['id'] for r in rows}==set(mapping)
wins={'expressive':0,'control':0,'tie':0};scores={'expressive':[],'control':[]};flags=[];result=[]
for r in rows:
 assert len(r['works'])==2 and {w['side'] for w in r['works']}=={'A','B'}
 values={}
 for w in r['works']:
  assert type(w['factError']) is bool and set(w['scores'])==set(weights) and all(type(v) is int and 1<=v<=5 for v in w['scores'].values())
  variant=mapping[r['id']][w['side']]
  score=sum(weights[k]*v/5 for k,v in w['scores'].items())
  values[variant]=score;scores[variant].append(score)
  if w['factError']:flags.append({'theme':r['id'],'variant':variant,'reason':r['reason']})
 assert r['preferred'] in ('A','B','tie') and r['reason'].strip()
 preferred='tie' if r['preferred']=='tie' else mapping[r['id']][r['preferred']]
 wins[preferred]+=1;result.append({'theme':r['id'],'scores':values,'preferred':preferred,'reason':r['reason']})
means={k:round(sum(v)/len(v),2) for k,v in scores.items()}
out={'scope':'one separate blinded AI evaluator; not a human panel or general model benchmark','weights':weights,'means':means,'wins':wins,'rows':result,'reviewerFactFlags':flags,'proposedQualityThreshold':{'meanAtLeast':80,'eachAtLeast':60,'independentHumanReviewRequiredForCertification':True},'artisticGate':'NOT_PASSED' if means['expressive']<80 or min(scores['expressive'])<60 else 'AI_THRESHOLD_PASSED_HUMAN_REVIEW_PENDING'}
print(json.dumps(out,ensure_ascii=False,indent=2))
