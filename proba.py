import json,sys,time,urllib.request
import korhazi
def le(u): time.sleep(.5); return urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"Mozilla/5.0 (mifertozlema.hu)"}),timeout=60).read()
a={};print(korhazi.frissit(a,le));print("JSON"+json.dumps(a["korjarv"],ensure_ascii=False));print("masodszor",korhazi.frissit(a,le))
L=korhazi.lapok(le(korhazi.ALAP+a["korjarv"]["fajl"]["mrk"]))
for e in a["korjarv"]["ev"]: print(e,"mrk eset",korhazi.osszeg(L[f"{e}_egysoros"],e,["mrk esetszám összesen","mrk fertőzések összes sz"]))
