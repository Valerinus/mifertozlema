import json,time,urllib.request
U="https://mifertozlema.s3r4p1s.workers.dev"
g=lambda p:json.loads(urllib.request.urlopen(urllib.request.Request(U+p,headers={"User-Agent":"mifertozlema.hu probe"}),timeout=60).read())
a=g("/hirek");print("ELSO",a["ido"],a["jo"],len(a["hir"]));time.sleep(35);a=g("/hirek");print("UTANA",a["ido"],a["jo"],"/",a["ossz"],"HIBA:",a["hiba"])
for h in a["hir"]: print("HIR",h["k"],h["m"],h["n"],h["f"],time.strftime("%m-%d %H:%M",time.gmtime(h["t"]/1000)),h["c"][:110],h["u"][:90])
m=g("/ma");print("MA",json.dumps({k:m[k] for k in("orszag","megye","napok")},ensure_ascii=False))
