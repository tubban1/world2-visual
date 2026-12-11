"""Offline research inventory; never imports third-party code/assets into the renderer.
Requires Python 3 and BeautifulSoup for HTML indices. All records remain unreviewed.
Run manually; no server-side fetch or user data transmission. Snapshot replaces only on success.
"""
import csv, io, json, re, sys
from collections import Counter, defaultdict
from pathlib import Path
from urllib.parse import urljoin, urlsplit, urlunsplit
from urllib.request import Request, urlopen
from concurrent.futures import ThreadPoolExecutor
from bs4 import BeautifulSoup
ROOT=Path(__file__).resolve().parents[1]
SOURCES={
"pudding":("https://raw.githubusercontent.com/the-pudding/website/main/docs/assets/data/stories.json","visual-story",125),
"explorables":("https://raw.githubusercontent.com/explorableexplanations/explorableexplanations.github.io/master/-data/explorables.csv","interactive-explanation",120),
"visual-cinnamon":("https://www.visualcinnamon.com/portfolio/","information-design",55),
"visual-cinnamon-art":("https://www.visualcinnamon.com/art/","data-art",40),
"data-sketches":("https://www.datasketch.es/","creative-data",24),
"ciechanowski":("https://ciechanow.ski/archives/","science-mechanism",22),
"distill":("https://distill.pub/","abstract-explanation",30),
"three-js":("https://raw.githubusercontent.com/mrdoob/three.js/r179/examples/files.json","spatial-technique",100),
}
def get(url):
    with urlopen(Request(url,headers={"User-Agent":"World2VisualResearch/1.0 (public metadata only)"}),timeout=12) as r:
        b=r.read(5_000_001)
        if len(b)>5_000_000:raise ValueError("Index exceeds size limit")
        return b.decode("utf-8")
def canonical(url):
    u=urlsplit(url)
    if u.scheme not in ("http","https") or not u.hostname or u.username or u.password:return None
    return (u.hostname.lower().removeprefix("www."),u.path.rstrip("/"),u.query,u.fragment)
def title_slug(url):
    return urlsplit(url).path.rstrip("/").split("/")[-1].replace("-"," ").replace("_"," ").title()
def parse(name,raw):
    url,category,_=SOURCES[name]; rows=[]
    def add(title,link,tag=category):
        if not title or not canonical(link):return
        rows.append({"title":title.strip()[:240],"url":link,"source":name,"sourceIndex":url,"category":tag,"status":"indexed","visualReview":"pending","rights":"not-cleared"})
    if name=="pudding":
        for d in json.loads(raw):
            link=urljoin("https://pudding.cool/",d.get("url",""))
            if urlsplit(link).hostname=="pudding.cool" and re.match(r"^/(?:\d{4}/\d{2}/|projects/)",urlsplit(link).path):add(d.get("hed") or d.get("short"),link)
    elif name=="explorables":
        for d in csv.DictReader(io.StringIO(raw)):
            add(d.get("Name"),d.get("Link",""),category)
    elif name=="three-js":
        for k,examples in json.loads(raw).items():
            if not (k.startswith("webgl") or k in ("physics","svg","css3d")):continue
            for e in examples:
                if re.search(r"animation|geometry|curve|light|shadow|material|particle|points|physics|shader|morph|instanc|clipping|interaction|camera|texture",e):
                    add(e.replace("_"," "),f"https://threejs.org/examples/#{e}",category)
    else:
        soup=BeautifulSoup(raw,"html.parser")
        for a in soup.select("a[href]"):
            link=urljoin(url,a["href"]);u=urlsplit(link);path=u.path
            label=a.get_text(" ",strip=True)
            if name=="data-sketches" and path.startswith("/project/"):add(title_slug(link),link)
            elif name.startswith("visual-cinnamon") and path.startswith("/"+("portfolio" if name=="visual-cinnamon" else "art")+"/") and len(path.strip("/").split("/"))==2:add(title_slug(link),link)
            elif name=="ciechanowski" and u.hostname=="ciechanow.ski" and re.fullmatch(r"/[a-z][a-z-]+/",path) and path not in ("/archives/",) and label:add(label,link)
            elif name=="distill" and u.hostname=="distill.pub" and re.match(r"^/\d{4}/[^/]+/?$",path) and not any(x in path for x in ("hiatus","editorial","update")):
                h=a.find(["h1","h2","h3","h4"]);add(h.get_text(" ",strip=True) if h else title_slug(link),link)
    return rows
def collect(item):
    name,(url,category,quota)=item
    return name,parse(name,get(url))
def main():
    with ThreadPoolExecutor(max_workers=4) as p:found=dict(p.map(collect,SOURCES.items()))
    curated=Path(ROOT/"lib/reference-library.mjs").read_text()
    known={canonical(x) for x in re.findall(r'r\("[^"]+","[^"]+","(https?://[^"]+)"',curated)}
    unique={}
    # Round-robin gives all source groups representation. No quality assertion from indexing.
    pools={}
    for name,items in found.items():
        local={}
        for item in items:
            key=canonical(item["url"])
            if key and key not in known:local.setdefault(key,item)
        pools[name]=list(local.values())
    def take(quota):
        for name,pool in pools.items():
            limit=quota(name)
            selected=sum(r["source"]==name for r in unique.values())
            while selected<limit and pool and len(unique)<500:
                r=pool.pop(0);key=canonical(r["url"])
                if key not in unique:unique[key]=r;selected+=1
    take(lambda name:SOURCES[name][2])
    while len(unique)<500 and any(pools.values()):
        before=len(unique);counts=Counter(r["source"] for r in unique.values());take(lambda name:counts[name]+1)
        if len(unique)==before and not any(pools.values()):break
    if len(unique)!=500:raise SystemExit(f"Insufficient unique candidates: {len(unique)}; existing snapshot unchanged")
    rows=list(unique.values())
    out={"format":"world2-reference-candidates-1","scope":"500 source-indexed links; not visually reviewed, not approved for generation, no copied assets","sources":{k:{"index":v[0],"indexed":len(found[k])} for k,v in SOURCES.items()},"counts":dict(Counter(r["source"] for r in rows)),"candidates":rows}
    path=ROOT/"research/references/candidates.json";tmp=path.with_suffix(".tmp");tmp.write_text(json.dumps(out,ensure_ascii=False,indent=2)+"\n");tmp.replace(path)
    print(json.dumps({"total":len(rows),"counts":out["counts"]}))
if __name__=="__main__":main()
