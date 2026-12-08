"""Inject click animations, Morph/fade transitions and hidden flags into a pptxgenjs deck."""
import json, re, sys, zipfile, shutil, os

src, spec_path, dst = sys.argv[1], sys.argv[2], sys.argv[3]
spec = json.load(open(spec_path))

class Ids:
    def __init__(self): self.n = 2
    def __call__(self):
        self.n += 1
        return self.n

def tgt(spid): return f'<p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl>'

def set_vis(ids, spid):
    return (f'<p:set><p:cBhvr><p:cTn id="{ids()}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn>'
            f'{tgt(spid)}<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr>'
            f'<p:to><p:strVal val="visible"/></p:to></p:set>')

def anim_prop(ids, spid, attr, frm, to, dur):
    return (f'<p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="{ids()}" dur="{dur}" fill="hold"/>'
            f'{tgt(spid)}<p:attrNameLst><p:attrName>{attr}</p:attrName></p:attrNameLst></p:cBhvr>'
            f'<p:tavLst><p:tav tm="0"><p:val><p:strVal val="{frm}"/></p:val></p:tav>'
            f'<p:tav tm="100000"><p:val><p:strVal val="{to}"/></p:val></p:tav></p:tavLst></p:anim>')

def filt(ids, spid, f, dur):
    return (f'<p:animEffect transition="in" filter="{f}"><p:cBhvr><p:cTn id="{ids()}" dur="{dur}"/>'
            f'{tgt(spid)}</p:cBhvr></p:animEffect>')

PRESET = {  # fx: (presetID, subtype)
    'fade': (10, 0), 'rise': (42, 0), 'zoom': (53, 16), 'wipeDown': (22, 1), 'wipeRight': (22, 8),
}

def effect(ids, spid, fx, delay, dur, node):
    pid, sub = PRESET[fx]
    ctn = ids()
    beh = set_vis(ids, spid)
    if fx == 'fade':
        beh += filt(ids, spid, 'fade', dur)
    elif fx == 'rise':
        beh += filt(ids, spid, 'fade', dur)
        beh += anim_prop(ids, spid, 'ppt_x', '#ppt_x', '#ppt_x', dur)
        beh += anim_prop(ids, spid, 'ppt_y', '#ppt_y+.03', '#ppt_y', dur)
    elif fx == 'zoom':
        beh += anim_prop(ids, spid, 'ppt_w', '#ppt_w*0.85', '#ppt_w', dur)
        beh += anim_prop(ids, spid, 'ppt_h', '#ppt_h*0.85', '#ppt_h', dur)
        beh += filt(ids, spid, 'fade', dur)
    elif fx == 'wipeDown':
        beh += filt(ids, spid, 'wipe(up)', dur)
    elif fx == 'wipeRight':
        beh += filt(ids, spid, 'wipe(left)', dur)
    return (f'<p:par><p:cTn id="{ctn}" presetID="{pid}" presetClass="entr" presetSubtype="{sub}" fill="hold" grpId="0" nodeType="{node}">'
            f'<p:stCondLst><p:cond delay="{delay}"/></p:stCondLst><p:childTnLst>{beh}</p:childTnLst></p:cTn></p:par>')

def timing(clicks, name2id, sp_ids):
    ids = Ids()
    pars = []
    used = []
    for cl in clicks:
        outer, inner = ids(), ids()
        effs = []
        for k, e in enumerate(cl):
            if e['name'] not in name2id:
                raise SystemExit(f"unknown shape name {e['name']}")
            spid = name2id[e['name']]
            used.append(spid)
            effs.append(effect(ids, spid, e['fx'], e.get('delay', 0), e.get('dur', 500), 'clickEffect' if k == 0 else 'withEffect'))
        pars.append(f'<p:par><p:cTn id="{outer}" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst>'
                    f'<p:par><p:cTn id="{inner}" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>'
                    + ''.join(effs) + '</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>')
    bld = ''.join(f'<p:bldP spid="{i}" grpId="0"/>' for i in dict.fromkeys(used) if i in sp_ids)
    return ('<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>'
            '<p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>'
            + ''.join(pars) +
            '</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>'
            '<p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq>'
            '</p:childTnLst></p:cTn></p:par></p:tnLst>' + (f'<p:bldLst>{bld}</p:bldLst>' if bld else '') + '</p:timing>')

MORPH = ('<mc:AlternateContent xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006">'
         '<mc:Choice xmlns:p159="http://schemas.microsoft.com/office/powerpoint/2015/09/main" Requires="p159">'
         '<p:transition xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main" spd="slow" p14:dur="1400"><p159:morph option="byObject"/></p:transition>'
         '</mc:Choice><mc:Fallback><p:transition spd="slow"><p:fade/></p:transition></mc:Fallback></mc:AlternateContent>')
FADE = '<p:transition spd="med"><p:fade/></p:transition>'

tmp = dst + '.d'
shutil.rmtree(tmp, ignore_errors=True)
zipfile.ZipFile(src).extractall(tmp)
report = []
for no, sp in spec.items():
    path = f'{tmp}/ppt/slides/slide{no}.xml'
    x = open(path, encoding='utf-8').read()
    name2id = {}
    for m in re.finditer(r'<p:cNvPr id="(\d+)" name="([^"]*)"', x):
        name2id.setdefault(m.group(2), m.group(1))
    sp_ids = set(re.findall(r'<p:sp><p:nvSpPr><p:cNvPr id="(\d+)"', x))
    add = (MORPH if sp['transition'] == 'morph' else FADE)
    if sp['clicks']:
        add += timing(sp['clicks'], name2id, sp_ids)
    x = x.replace('</p:clrMapOvr>', '</p:clrMapOvr>' + add, 1)
    if sp.get('hidden'):
        x = x.replace('<p:sld ', '<p:sld show="0" ', 1)
    open(path, 'w', encoding='utf-8').write(x)
    report.append((int(no), sp['transition'], len(sp['clicks']), sp.get('hidden', False)))
if os.path.exists(dst): os.remove(dst)
# zip: [Content_Types].xml first
with zipfile.ZipFile(dst, 'w', zipfile.ZIP_DEFLATED) as z:
    z.write(f'{tmp}/[Content_Types].xml', '[Content_Types].xml')
    for root, _, files in os.walk(tmp):
        for f in files:
            full = os.path.join(root, f); arc = os.path.relpath(full, tmp)
            if arc != '[Content_Types].xml': z.write(full, arc)
shutil.rmtree(tmp)
for r in sorted(report): print('slide %2d  transition=%-5s  clicks=%d  hidden=%s' % r)
