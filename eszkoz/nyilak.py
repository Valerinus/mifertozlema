"""Az ONI-térkép (2. ábra) nyilainak leolvasása: 1 emelkedik, 0 stagnál, -1 csökken."""
import numpy as np
from PIL import Image
# a nyilak helye az 1386×981-es eredeti képen (minden héten ugyanott vannak)
HELY = {"Budapest Észak": (417, 148), "Budapest Központ": (349, 189), "Budapest Dél": (416, 243), "Salgótarján": (757, 255), "Eger": (862, 307), "Miskolc": (922, 257), "Nyíregyháza": (1113, 296), "Győr": (349, 374), "Tatabánya": (493, 412), "Budapest agglomeráció": (583, 463), "Debrecen": (1109, 410), "Szombathely": (149, 498), "Veszprém": (394, 530), "Székesfehérvár": (496, 514), "Szolnok": (829, 517), "Kecskemét": (733, 592), "Zalaegerszeg": (186, 606), "Kaposvár": (371, 740), "Szekszárd": (544, 751), "Pécs": (454, 823), "Szeged": (824, 776), "Békéscsaba": (1004, 651)}
MINTA = {1: (1185, 771), 0: (1188, 837), -1: (1185, 896)}   # a jelmagyarázat nyilai: ezek a minták


R = 27

def minta(m):
    """A három mintanyíl sötét pontjai a jelmagyarázatból, a nyíl közepére igazítva."""
    ki = {}
    for v, (cx, cy) in MINTA.items():
        y, x = np.where(m[cy - R:cy + R + 1, cx - R - 4:cx + R + 5])
        if len(y) < 120: raise ValueError("nincs meg a jelmagyarázat, megváltozott a térkép")
        ki[v] = (y - (y.min() + y.max()) // 2, x - (x.min() + x.max()) // 2)
    return ki

def irany(m, cx, cy, mt):
    """Melyik mintanyíl illik ide a legjobban, néhány pixel eltolást megengedve."""
    pont = {v: max(m[cy + dy + y, cx + dx + x].mean() for dy in range(-6, 7) for dx in range(-6, 7)) for v, (y, x) in mt.items()}
    r = sorted(pont, key=pont.get, reverse=True)
    if pont[r[0]] < .72 or pont[r[0]] - pont[r[1]] < .12: raise ValueError(f"bizonytalan nyíl itt: {cx},{cy} {pont}")
    return r[0], pont[r[0]]

def terkep(ut):
    k = Image.open(ut).convert("RGB")
    if abs(k.width / k.height - 1386 / 981) > .02: raise ValueError(f"más méretű térkép: {k.size}")
    if k.width != 1386: k = k.resize((1386, 981), Image.LANCZOS)
    return np.asarray(k).astype(int)

SZINT = {4: (1175, 596), 3: (1175, 628), 2: (1175, 659), 1: (1175, 690)}   # a jelmagyarázat színmintái
def szintek(ut):
    """A települések szintje (1 alacsony … 4 magas) a térkép színeiből: a nyílhoz legközelebbi 60 színes képpont többsége."""
    a = terkep(ut); minta_ = {v: np.median(a[y - 5:y + 6, x - 12:x + 13].reshape(-1, 3), axis=0) for v, (x, y) in SZINT.items()}; V = list(minta_); M = np.array([minta_[v] for v in V])
    if min(np.abs(M[i] - M[j]).sum() for i in range(4) for j in range(i)) < 60 or M.min(1).max() > 170: raise ValueError("nincs meg a színek jelmagyarázata, megváltozott a térkép")
    ki = {}
    for n, (cx, cy) in HELY.items():
        r = 46; t = a[cy - r:cy + r + 1, cx - r:cx + r + 1]; d = np.abs(t[:, :, None, :] - M).sum(3); ok = np.argwhere(d.min(2) < 45)
        if len(ok) < 60: raise ValueError(f"{n}: nincs szín a nyíl körül")
        kozel = ok[np.argsort(((ok - r) ** 2).sum(1))[:60]]; db = np.bincount([d[y, x].argmin() for y, x in kozel], minlength=4)
        if db.max() < 48: raise ValueError(f"{n}: nem egyértelmű szín {db}")
        ki[n] = V[int(db.argmax())]
    return ki

def nyilak(ut):
    m = terkep(ut).max(2) < 110; mt = minta(m)
    return {n: irany(m, *c, mt)[0] for n, c in HELY.items()}
