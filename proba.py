import subprocess,sys
subprocess.run([sys.executable,"-m","pip","install","-q","playwright"],check=True);subprocess.run([sys.executable,"-m","playwright","install","--with-deps","chromium"],check=True,stdout=subprocess.DEVNULL)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={"width":390,"height":844});e=[];g.on("pageerror",lambda x:e.append(str(x)));g.on("console",lambda m:e.append(m.text[:160]) if m.type=="error" else 0)
    g.goto("https://mifertozlema.hu/?p=1",wait_until="load");g.wait_for_timeout(5000)
    print("ELO latszik:",g.is_visible("#hirek"),g.is_visible("#te"),g.is_visible("#kj"))
    print("ELO fejlec:",g.inner_text("#hisor").replace("\n"," "));print("ELO",g.inner_text("#hiido"),"|",g.inner_text("#hilead"));print("ELO lista:",g.inner_text("#hilist").replace("\n"," / ")[:1500])
    g.evaluate("document.querySelector('#te').scrollIntoView()");g.wait_for_timeout(2500);print("ELO te:",g.inner_text("#telead"),"|",g.inner_text("#efriss").replace("\n"," "));g.evaluate("document.querySelector('#kj').scrollIntoView()");g.wait_for_timeout(1500);print("ELO korhaz:",g.inner_text("#kjlead"));print("ELO sw",g.evaluate("document.documentElement.scrollWidth"),"hibak",e);b.close()
