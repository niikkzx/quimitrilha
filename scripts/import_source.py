"""Import the supplied specification, independently compare every front with the PDF.
Run only for a deliberately reviewed source update. Published builds never modify fronts.
"""
import re, json, hashlib, shutil, argparse
from pathlib import Path
import fitz

ROOT = Path(__file__).resolve().parents[1]
def compact(text): return re.sub(r'\s+', '', text)

def main(pdf, specification):
    text = Path(specification).read_text()
    cards=[]
    blocks=re.findall(r'### CARTA (\d{2}) — ([^\n]+)\n(.*?)(?=\n### CARTA|\n## 11\.|\Z)', text, re.S)
    assert len(blocks)==40, f'{len(blocks)} cartas na especificação'
    doc=fitz.open(pdf)
    assert len(doc)==4
    w,h=doc[0].rect.width,doc[0].rect.height
    cw,ch=100*72/25.4,57*72/25.4
    x0,y0=(w-2*cw)/2,(h-5*ch)/2
    fronts=[]
    for idtext,category,block in blocks:
        id=int(idtext)
        question=re.search(r'Pergunta: (.*?)\n\nA\)',block,re.S)[1].strip()
        opts=re.search(r'\nA\) (.*?)\nB\) (.*?)\nC\) (.*?)\nD\) (.*?)\n\n\*\*Resposta correta:',block,re.S).groups()
        options=[{'id':letter,'text':opt.strip()} for letter,opt in zip('ABCD',opts)]
        answer=re.search(r'\*\*Resposta correta: ([ABCD])\)',block)[1]
        explanation=re.search(r'Explicação: (.*?)(?=\nCuriosidade:|\nVisualização:|\n# NÍVEL|\Z)',block,re.S)[1].strip().replace('**','')
        cur=re.search(r'Curiosidade: (.*?)(?=\n\n|\Z)',block,re.S)
        slot=(id-1)%10; page=doc[(id-1)//10]
        rect=fitz.Rect(x0+(slot%2)*cw,y0+(slot//2)*ch,x0+(slot%2+1)*cw,y0+(slot//2+1)*ch)
        pdftext=page.get_text(clip=rect)
        lines=[s.strip() for s in pdftext.splitlines() if s.strip()]
        start=next(i for i,v in enumerate(lines) if v==category.upper())+1
        content=' '.join(lines[start:])
        expected=question+' '+' '.join(f'{o["id"]}) {o["text"]}' for o in options)
        assert compact(content)==compact(expected), f'Divergência na carta {id}:\n{content}\n{expected}'
        difficulty='easy' if id<=15 else 'medium' if id<=30 else 'hard'
        front={'id':id,'difficulty':difficulty,'category':category,'question':question,'options':options}
        fronts.append(front)
        cards.append({**front,'correctAnswer':answer,'explanation':explanation,'calculationSteps':[], 'curiosity':cur[1].strip() if cur else '', 'visualizationType':'atoms'})
    destination=ROOT/'source';destination.mkdir(exist_ok=True)
    shutil.copyfile(pdf,destination/'quimitrilha_frentes_final.pdf')
    shutil.copyfile(specification,destination/'especificacoes.txt')
    (ROOT/'site/data/cards.json').write_text(json.dumps(cards,ensure_ascii=False,indent=2)+'\n')
    manifest={'schemaVersion':1,'sourceFile':'quimitrilha_frentes_final.pdf','sourceSha256':hashlib.sha256(Path(pdf).read_bytes()).hexdigest(),'sourceAvailable':True,'transcriptionReviewed':True,'fronts':fronts,'frontLayout':{'page':'A4','cardWidthMm':100,'cardHeightMm':57,'columns':2,'rows':5,'order':'row-major','marginLeftMm':5,'marginTopMm':6},'publicBaseUrl':None}
    (ROOT/'site/data/source-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
    print('40/40 perguntas e 160/160 alternativas conferidas com os recortes do PDF. Somente espaços de diagramação normalizados.')
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('pdf');p.add_argument('specification');a=p.parse_args();main(a.pdf,a.specification)
