"""Offline, reviewable repair of the actual independent author's invalid wire representation.
Not an alternate public schema; does not change the factual claims or substitute new concepts.
"""
import sys,json,copy
from pathlib import Path
raw=json.loads(Path(sys.argv[1]).read_text());out=copy.deepcopy(raw);repairs=[]
for w in out['works']:
 d=w['document'];changes=[]
 for s in d['sources']:
  if 'taskExcerpt' in s:s['excerpt']=s.pop('taskExcerpt');s['label']='Supplied fictional or illustrative task';changes.append('source wire keys')
 for e in d['elements']:
  if e['kind']=='vector':
   points=[];commands=[]
   for c in e['commands']:
    op=c['op']
    if op=='Z':commands.append({'op':'Z'});continue
    if op in ('M','L'):p=[[c['x'],c['y']]]
    elif op=='Q':p=[[c['x'],c['y']],[c['x2'],c['y2']]]
    elif op=='C':p=[[c['x'],c['y']],[c['x2'],c['y2']],[c['x3'],c['y3']]]
    else:raise ValueError(op)
    points+=p;commands.append((op,p))
   # Preserve absolute local geometry, including original control handles outside nominal boxes.
   # Rebase bbox to the full control hull (when possible) instead of distorting coordinates.
   minx=min([0]+[p[0] for p in points]);miny=min([0]+[p[1] for p in points]);maxx=max([e['w']]+[p[0] for p in points]);maxy=max([e['h']]+[p[1] for p in points])
   if e['x']+minx<0 or e['y']+miny<0 or e['x']+maxx>d['canvas']['width'] or e['y']+maxy>d['canvas']['height']:raise ValueError((w['id'],e['id'],'control hull outside canvas'))
   e['x']+=minx;e['y']+=miny;e['w']=maxx-minx;e['h']=maxy-miny
   def norm(p):return [round((p[0]-minx)*100/e['w'],8),round((p[1]-miny)*100/e['h'],8)]
   q=[]
   for item in commands:
    if isinstance(item,dict):q.append(item);continue
    op,p=item;a={'op':op,'to':norm(p[-1])}
    if op in ('Q','C'):a['control']=norm(p[0])
    if op=='C':a['control2']=norm(p[1])
    q.append(a)
   e['commands']=q
   if e['fill'].startswith('#'):
    color=e['fill'];e['fill']='solid';e['paint']={'type':'linear','from':[0,0],'to':[100,0],'stops':[{'at':0,'color':color},{'at':1,'color':color}]}
   if type(e.get('clip')) is bool:e['clip']='rect' if e['clip'] else 'none'
   changes.append(e['id']+': path coordinates, paint and clip wire keys; preserve absolute geometry')
  elif e['kind']=='repeat':
   old=e['appearance'];e.update(role='count',unit='seeds',glyph={'shape':'ellipse','aspect':1},arrangement={'type':'phyllotaxis'},appearance={'colors':[old['fill']],'size':old['size']/min(e['w'],e['h'])})
   # Count role explicitly forbids arbitrary overlap. Use approved equal-mark arrangement.
   changes.append(e['id']+': exact count role, ordered placement and pixel-to-relative size; count unchanged')
 repairs.append({'id':w['id'],'changes':changes})
Path(sys.argv[2]).write_text(json.dumps(out,ensure_ascii=False,indent=2));Path(sys.argv[3]).write_text(json.dumps(repairs,ensure_ascii=False,indent=2))
