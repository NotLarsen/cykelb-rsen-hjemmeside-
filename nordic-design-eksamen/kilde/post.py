"""Efterbehandling: navngiv pladsholdere, indsæt Morph/Fade-overgange og klikstyrede animationer i OOXML."""
import json, re, sys, zipfile, shutil

SRC, DST = sys.argv[1], sys.argv[2]
meta = json.load(open("meta.json"))
anims, trans = meta["anim"], {int(k): v for k, v in meta["trans"].items()}

PH_NAMES = {  # layout name -> names in placeholder order (idx 100, 101, ...)
    "ND Forside": ["!!Eyebrow", "!!Title", "!!Subtitle"],
    "ND Indhold lys": ["!!Eyebrow", "!!Title", "!!Subtitle", "Kilde"],
    "ND Indhold mørk": ["!!Eyebrow", "!!Title", "!!Subtitle", "Kilde"],
    "ND Statement mørk": ["!!Eyebrow", "Kilde"],
    "ND Sektion": ["!!Eyebrow", "!!Title", "!!Subtitle"],
}
LAYOUT_LABEL = {"!!Eyebrow": "Overlinje", "!!Title": "Titel", "!!Subtitle": "Undertitel", "Kilde": "Kilde"}

zin = zipfile.ZipFile(SRC)
files = {n: zin.read(n) for n in zin.namelist()}

# layout file -> layout name
layout_name = {}
for n, b in files.items():
    if re.match(r"ppt/slideLayouts/slideLayout\d+\.xml$", n):
        m = re.search(r'<p:cSld name="([^"]*)"', b.decode("utf8"))
        layout_name[n.split("/")[-1]] = m.group(1) if m else ""

def rename_ph(xml, names):
    def rep(m):
        idx = int(m.group(2)); i = idx - 100
        if 0 <= i < len(names):
            return m.group(0).replace(f'name="{m.group(1)}"', f'name="{names[i]}"', 1)
        return m.group(0)
    return re.sub(r'<p:cNvPr id="\d+" name="([^"]*)">(?:(?!</p:nvSpPr>).)*?<p:ph\s[^>]*?idx="(\d+)"', rep, xml, flags=re.S)

# rename layout placeholders too (friendlier in the Selection Pane)
for n in list(files):
    if re.match(r"ppt/slideLayouts/slideLayout\d+\.xml$", n):
        ln = layout_name[n.split("/")[-1]]
        if ln in PH_NAMES:
            names = [LAYOUT_LABEL.get(x, x) for x in PH_NAMES[ln]]
            files[n] = rename_ph(files[n].decode("utf8"), names).encode("utf8")

P14 = 'xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main"'
def transition_xml(t):
    dur = int(t["dur"])
    spd = "med" if dur < 750 else "slow"
    if t["type"] == "morph":
        return ('<mc:AlternateContent xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006">'
                f'<mc:Choice xmlns:p159="http://schemas.microsoft.com/office/powerpoint/2015/09/main" {P14} Requires="p159">'
                f'<p:transition spd="{spd}" p14:dur="{dur}"><p159:morph option="byObject"/></p:transition></mc:Choice>'
                f'<mc:Fallback><p:transition spd="{spd}"><p:fade/></p:transition></mc:Fallback></mc:AlternateContent>')
    return ('<mc:AlternateContent xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006">'
            f'<mc:Choice {P14} Requires="p14"><p:transition spd="{spd}" p14:dur="{dur}"><p:fade/></p:transition></mc:Choice>'
            f'<mc:Fallback><p:transition spd="{spd}"><p:fade/></p:transition></mc:Fallback></mc:AlternateContent>')

class Ids:
    def __init__(self): self.n = 2
    def __call__(self): self.n += 1; return self.n

def tgt(spid): return f'<p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl>'

def effect_xml(ids, spid, fx, delay, dur, node):
    set_vis = (f'<p:set><p:cBhvr><p:cTn id="{ids()}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn>'
               f'{tgt(spid)}<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set>')
    if fx == "fade":
        pid, sub, body = 10, 0, f'<p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="{ids()}" dur="{dur}"/>{tgt(spid)}</p:cBhvr></p:animEffect>'
    elif fx == "zoom":
        pid, sub = 53, 16
        body = ""
        for attr in ("ppt_w", "ppt_h"):
            body += (f'<p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="{ids()}" dur="{dur}" fill="hold"/>{tgt(spid)}'
                     f'<p:attrNameLst><p:attrName>{attr}</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst>'
                     f'<p:tav tm="0"><p:val><p:strVal val="#{attr}*0.92"/></p:val></p:tav>'
                     f'<p:tav tm="100000"><p:val><p:strVal val="#{attr}"/></p:val></p:tav></p:tavLst></p:anim>')
        body += f'<p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="{ids()}" dur="{dur}"/>{tgt(spid)}</p:cBhvr></p:animEffect>'
    elif fx in ("wipeUp", "wipeRight"):
        pid = 22
        sub, filt = (4, "wipe(up)") if fx == "wipeUp" else (8, "wipe(right)")
        body = f'<p:animEffect transition="in" filter="{filt}"><p:cBhvr><p:cTn id="{ids()}" dur="{dur}"/>{tgt(spid)}</p:cBhvr></p:animEffect>'
    else:
        raise ValueError(fx)
    return (f'<p:par><p:cTn id="{ids()}" presetID="{pid}" presetClass="entr" presetSubtype="{sub}" fill="hold" grpId="0" nodeType="{node}">'
            f'<p:stCondLst><p:cond delay="{delay}"/></p:stCondLst><p:childTnLst>{set_vis}{body}</p:childTnLst></p:cTn></p:par>')

def timing_xml(slide_anims, idmap, kinds):
    ids = Ids()
    steps = sorted({a["step"] for a in slide_anims})
    clicks = ""
    bld = []
    for st in steps:
        group = [a for a in slide_anims if a["step"] == st]
        group.sort(key=lambda a: a["delay"])
        outer, inner = ids(), ids()
        effs = ""
        for k, a in enumerate(group):
            spid = idmap[a["name"]]
            effs += effect_xml(ids, spid, a["fx"], a["delay"], a["dur"], "clickEffect" if k == 0 else "withEffect")
            if kinds.get(spid) == "sp" and spid not in bld: bld.append(spid)
        clicks += (f'<p:par><p:cTn id="{outer}" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst>'
                   f'<p:par><p:cTn id="{inner}" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>{effs}'
                   f'</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>')
    bldlst = "".join(f'<p:bldP spid="{s}" grpId="0" animBg="1"/>' for s in bld)
    return ('<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>'
            '<p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>'
            f'{clicks}</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>'
            '<p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq>'
            f'</p:childTnLst></p:cTn></p:par></p:tnLst>' + (f'<p:bldLst>{bldlst}</p:bldLst>' if bldlst else '') + '</p:timing>')

nslides = len([n for n in files if re.match(r"ppt/slides/slide\d+\.xml$", n)])
report = []
for i in range(1, nslides + 1):
    fn = f"ppt/slides/slide{i}.xml"
    xml = files[fn].decode("utf8")
    rels = files[f"ppt/slides/_rels/slide{i}.xml.rels"].decode("utf8")
    lay = re.search(r'slideLayouts/(slideLayout\d+\.xml)', rels).group(1)
    ln = layout_name[lay]
    if ln in PH_NAMES:
        xml = rename_ph(xml, PH_NAMES[ln])
    # id map + element kind
    idmap, kinds = {}, {}
    for m in re.finditer(r'<p:(sp|pic|cxnSp|graphicFrame)>\s*<p:nv\w+Pr>\s*<p:cNvPr id="(\d+)" name="([^"]*)"', xml):
        kind, spid, name = m.group(1), m.group(2), m.group(3)
        if name in idmap and name.startswith("!!"):
            raise SystemExit(f"duplicate morph name {name} on slide {i}")
        idmap[name] = spid; kinds[spid] = kind
    sa = [a for a in anims if a["slide"] == i]
    missing = [a["name"] for a in sa if a["name"] not in idmap]
    if missing: raise SystemExit(f"slide {i}: missing {missing[:5]}")
    ins = ""
    if i in trans: ins += transition_xml(trans[i])
    if sa: ins += timing_xml(sa, idmap, kinds)
    if ins:
        assert "<p:timing>" not in xml and "<p:transition" not in xml
        if "</p:clrMapOvr>" in xml:
            xml = xml.replace("</p:clrMapOvr>", "</p:clrMapOvr>" + ins, 1)
        else:
            xml = xml.replace("</p:cSld>", "</p:cSld>" + ins, 1)
    files[fn] = xml.encode("utf8")
    report.append((i, trans.get(i, {}).get("type", "-"), len({a['step'] for a in sa}), len(sa)))

zout = zipfile.ZipFile(DST, "w", zipfile.ZIP_DEFLATED)
for n in zin.namelist():  # keep original order ([Content_Types].xml first)
    zout.writestr(n, files[n])
zout.close()
for r in report: print("slide %2d  transition=%-6s clicks=%d effects=%d" % r)
