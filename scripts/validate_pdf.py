"""Decode every QR from the actual rendered PDF, not only the source PNGs."""
from pathlib import Path
import json
import fitz
import zxingcpp
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
MM=72/25.4
report=json.loads((ROOT/'site/downloads/validacao_qrcodes.json').read_text())
results=[]
for name,key in [('quimitrilha_versos_A4.pdf','directOrder'),('quimitrilha_versos_duplex_A4.pdf','duplexLongEdgeOrder')]:
    doc=fitz.open(ROOT/'site/downloads'/name)
    assert len(doc)==4
    count=0
    for page_index,page in enumerate(doc):
        assert abs(page.rect.width-210*MM)<.01 and abs(page.rect.height-297*MM)<.01
        for slot,id in enumerate(report[key][page_index]):
            x=5*MM+(slot%2)*100*MM;y=6*MM+(slot//2)*57*MM
            clip=fitz.Rect(x,y,x+100*MM,y+57*MM)
            pix=page.get_pixmap(matrix=fitz.Matrix(2,2),clip=clip)
            result=zxingcpp.read_barcode(Image.frombytes('RGB',[pix.width,pix.height],pix.samples))
            expected=f'{report["publicBaseUrl"]}carta/{id:02}/?jogo=1'
            assert result and result.text==expected,(name,page_index,slot,id)
            assert f'CARTA {id:02}' in page.get_text(clip=clip)
            count+=1
    results.append({'filename':name,'pages':4,'decodedFromRenderedPdf':count,'sizeMm':[210,297]})
(ROOT/'output/validacao_pdf.json').write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n')
print('80/80 QR Codes decodificados a partir dos dois PDFs finais: 40 em ordem direta, 40 em ordem duplex. A4 e posição da numeração conferidos.')
