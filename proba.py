import csv,datetime as dt,io,json,re,time,urllib.parse,urllib.request,xml.etree.ElementTree as ET
UA={"User-Agent":"mifertozlema.hu probe (https://mifertozlema.hu)"}
def le(u,t=40): return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=t).read()
W="https://wikimedia.org/api/rest_v1/metrics/pageviews"
CIK=["Influenza","Covid19","Nátha","Megfázás","Láz","Köhögés","Torokgyulladás","Torokfájás","Mandulagyulladás","Tüdőgyulladás","Bronchitis","Hörghurut","Norovírus","Rotavírus","Hasmenés","Hányás","Calicivírus","Bárányhimlő","Kanyaró","Skarlát","Paracetamol","Ibuprofén","Metamizol-nátrium","Acetilcisztein","Szezonális influenza","Spanyolnátha","Orrmelléküreg-gyulladás","Arcüreggyulladás","Krupp","Szamárköhögés","Vírus","RS-vírus","SARS-CoV-2","Influenzavírus"]
ma=dt.date.today();veg=ma.strftime("%Y%m%d");kezd="20240701";ki={}
def heti(d):
    h={}
    for n,v in d.items():
        i=n.isocalendar();h.setdefault((i[0],i[1]),[]).append(v)
    return {k:sum(v) for k,v in h.items() if len(v)==7}
ossz={dt.datetime.strptime(x["timestamp"][:8],"%Y%m%d").date():x["views"] for x in json.loads(le(f"{W}/aggregate/hu.wikipedia/all-access/user/daily/{kezd}00/{veg}00"))["items"]}
print("huwiki utolsó nap",max(ossz),ossz[max(ossz)])
for c in CIK:
    try:
        d={dt.datetime.strptime(x["timestamp"][:8],"%Y%m%d").date():x["views"] for x in json.loads(le(f"{W}/per-article/hu.wikipedia/all-access/user/{urllib.parse.quote(c.replace(' ','_'),safe='')}/daily/{kezd}/{veg}"))["items"]};ki[c]=d
    except Exception as e: print("nincs",c,getattr(e,"code",e))
    time.sleep(.15)
ili={}
for r in csv.DictReader(io.StringIO(le("https://raw.githubusercontent.com/EU-ECDC/Respiratory_viruses_weekly_data/main/data/ILIARIRates.csv",90).decode())):
    if r.get("countryname")=="Hungary" and r.get("age") in("total","all","Total") : ili.setdefault(r["indicator"],{})[tuple(int(x) for x in r["yearweek"].split("-W"))]=float(r["value"] or 0)
print({k:(len(v),max(v)) for k,v in ili.items()})
def r(a,b):
    n=len(a);ma_,mb=sum(a)/n,sum(b)/n;s=sum((x-ma_)*(y-mb) for x,y in zip(a,b));va=sum((x-ma_)**2 for x in a);vb=sum((y-mb)**2 for y in b);return s/(va*vb)**.5 if va*vb else 0
HO=heti(ossz);print("cikk | napi átlag | r ILI | r ARI | tél r | utolsó 10 nap")
for c,d in sorted(ki.items(),key=lambda q:-sum(q[1].values())):
    h=heti(d);s=[]
    for k in ("ILIconsultationrate","ARIconsultationrate"):
        q=ili.get(k,{});w=[x for x in h if x in q and x in HO];s.append(round(r([h[x]/HO[x] for x in w],[q[x] for x in w]),2) if len(w)>10 else None)
    q=ili.get("ILIconsultationrate",{});w=[x for x in h if x in q and x in HO and (x[1]>=40 or x[1]<=15)];s.append((round(r([h[x]/HO[x] for x in w],[q[x] for x in w]),2),len(w)) if len(w)>10 else None)
    print(c,"|",round(sum(d.values())/len(d),1),"|",*s,"|",[d.get(ma-dt.timedelta(i),0) for i in range(11,0,-1)])
print("HETI",json.dumps({c:{f"{a}-{b}":v for (a,b),v in heti(d).items()} for c,d in ki.items() if c in("Influenza","Nátha","Láz","Köhögés","Norovírus","Covid19","Tüdőgyulladás","Paracetamol")},ensure_ascii=False)[:9000])
print("ILI",json.dumps({k:{f"{a}-{b}":v for (a,b),v in sorted(q.items())[-80:]} for k,q in ili.items()})[:5000])
LAP={"baon":"Bács-Kiskun","bama":"Baranya","beol":"Békés","boon":"Borsod","delmagyar":"Csongrád","feol":"Fejér","kisalfold":"Győr","haon":"Hajdú","heol":"Heves","szoljon":"Jász","kemma":"Komárom","nool":"Nógrád","sonline":"Somogy","szon":"Szabolcs","teol":"Tolna","vaol":"Vas","veol":"Veszprém","zaol":"Zala","duol":"Dunaújváros"}
FE=[(k,f"https://www.{k}.hu/publicapi/hu/rss/{k}/articles") for k in LAP]+[("origo","https://www.origo.hu/publicapi/hu/rss/origo/articles"),("telex","https://telex.hu/rss"),("hvg","https://hvg.hu/rss"),("24","https://24.hu/feed/"),("index","https://index.hu/24ora/rss/"),("infostart","https://infostart.hu/24ora/rss/"),("portfolio","https://www.portfolio.hu/rss/all.xml"),("penzcentrum","https://www.penzcentrum.hu/rss/all.xml"),("oni","https://nngyk.gov.hu/hu/?format=feed&type=rss"),("weborvos","https://weborvos.hu/feed"),("medicalonline","https://medicalonline.hu/rss"),("444","https://444.hu/feed"),("nepszava","https://nepszava.hu/feed")]
KU=re.compile(r"influenz|covid|koronavírus|járvány|látogatási tilalom|norovírus|kalicivírus|hepatitis|kanyaró|légúti|fertőz",re.I)
for k,u in FE:
    try:
        b=le(u,25);x=ET.fromstring(b);I=[(i.findtext("title") or "",i.findtext("pubDate") or "") for i in x.iter("item")];j=[i for i in I if KU.search(i[0])]
        print("RSS",k,len(I),"tétel, legrégebbi",I[-1][1][:25] if I else "-","| talál",len(j),[a[0][:90] for a in j[:4]])
    except Exception as e: print("RSS",k,"HIBA",getattr(e,"code",type(e).__name__))
