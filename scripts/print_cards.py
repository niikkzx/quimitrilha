"""Generate and decode 40 QR codes, plus exact A4 back layouts.
Usage: python scripts/print_cards.py --base-url https://your-site/ --output site/downloads
"""
from pathlib import Path
import argparse, json, re, ipaddress, hashlib, csv, io, zipfile
from urllib.parse import urlsplit, urlunsplit
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor, black, white
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.graphics.barcode.qrencoder import QRCode, QRErrorCorrectLevel
from PIL import Image, ImageDraw

ROOT=Path(__file__).resolve().parents[1]

def public_base(raw):
    u=urlsplit(raw);host=u.hostname or ''
    if u.scheme!='https' or u.username or u.password or u.query or u.fragment or u.port:
        raise ValueError('Use URL HTTPS pública sem porta, parâmetros ou credenciais.')
    try: ipaddress.ip_address(host); raise ValueError('Use um nome de domínio público permanente, não um IP.')
    except ValueError as err:
        if 'permanente' in str(err): raise
    if '.' not in host or re.search(r'(^|\.)(localhost|local|internal|invalid|test|example|example\.com|example\.org|example\.net|ngrok-free\.app|ngrok\.io|trycloudflare\.com)$',host):
        raise ValueError('Endereço local, reservado ou temporário não serve para impressão.')
    return urlunsplit((u.scheme,u.netloc,u.path.rstrip('/')+'/', '', ''))

def encode(text):
    qr=QRCode(None,QRErrorCorrectLevel.Q);qr.addData(text);qr.make();return qr.modules

def svg(matrix):
    n=len(matrix);s=n+8
    path=''.join(f'M{x+4} {y+4}h1v1h-1z' for y,row in enumerate(matrix) for x,v in enumerate(row) if v)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {s} {s}" shape-rendering="crispEdges"><rect width="{s}" height="{s}" fill="#fff"/><path d="{path}" fill="#000"/></svg>'

def image(matrix,scale=16):
    n=len(matrix)+8;im=Image.new('RGB',(n*scale,n*scale),'white');draw=ImageDraw.Draw(im)
    for y,row in enumerate(matrix):
        for x,v in enumerate(row):
            if v: draw.rectangle(((x+4)*scale,(y+4)*scale,(x+5)*scale-1,(y+5)*scale-1),fill='black')
    return im

def draw_qr(c,matrix,x,y,size):
    unit=size/(len(matrix)+8);c.setFillColor(white);c.rect(x,y,size,size,fill=1,stroke=0);c.setFillColor(black)
    # Draw vector modules with 4 full modules of quiet zone on each side.
    for row,values in enumerate(matrix):
        for col,val in enumerate(values):
            if val:c.rect(x+(col+4)*unit,y+size-(row+5)*unit,unit,unit,fill=1,stroke=0)

def font_setup():
    # Included project fonts keep the PDF generator portable.
    regular=ROOT/'source/fonts/Inter-Regular.ttf';bold=ROOT/'source/fonts/SpaceGrotesk-Bold.ttf'
    pdfmetrics.registerFont(TTFont('QTText',str(regular)))
    pdfmetrics.registerFont(TTFont('QTTitle',str(bold)))

def pdf(path,matrices,mirror=False):
    font_setup();c=canvas.Canvas(str(path),pagesize=A4,pageCompression=1)
    c.setTitle('QUIMITRILHA · Versos das 40 cartas'+(' · Duplex borda longa' if mirror else ' · Ordem direta'))
    c.setAuthor('QUIMITRILHA');width,height=A4
    order=[]
    for page in range(4):
        ids=list(range(page*10+1,page*10+11))
        if mirror: ids=[v for i in range(0,10,2) for v in (ids[i+1],ids[i])]
        order.append(ids)
        for pos,id in enumerate(ids):
            x=5*mm+(pos%2)*100*mm;y=height-6*mm-(pos//2+1)*57*mm
            c.setFillColor(white);c.rect(x,y,100*mm,57*mm,fill=1,stroke=0)
            # Full-width top band, contiguous card edges, solid trimming border.
            c.setFillColor(HexColor('#0B162C'));c.rect(x,y+47.5*mm,100*mm,9.5*mm,fill=1,stroke=0)
            c.setFillColor(HexColor('#22D3EE'));c.setFont('QTTitle',11);c.drawCentredString(x+50*mm,y+50.8*mm,'QUIMITRILHA')
            c.setFillColor(HexColor('#0B162C'));c.setFont('QTTitle',8.5);c.drawCentredString(x+50*mm,y+43.2*mm,f'CARTA {id:02}')
            draw_qr(c,matrices[id],x+34*mm,y+10*mm,32*mm)
            c.setFillColor(HexColor('#0B162C'));c.setFont('QTText',7.8);c.drawCentredString(x+50*mm,y+5.3*mm,'Escaneie para descobrir a resposta')
            c.setLineWidth(.15*mm);c.setStrokeColor(HexColor('#9AACC3'));c.rect(x,y,100*mm,57*mm,fill=0,stroke=1)
        c.showPage()
    c.save();return order

def generate(base,out,decode=True):
    base=public_base(base);out=Path(out);out.mkdir(parents=True,exist_ok=True)
    codes=[];matrices={};decoder=None
    if decode:
        try: import zxingcpp as decoder
        except ImportError: raise RuntimeError('Instale zxing-cpp para validar os QR Codes. Nenhuma validação foi simulada.')
    for id in range(1,41):
        target=f'{base}carta/{id:02}/?jogo=1';m=encode(target);matrices[id]=m
        im=image(m);result=decoder.read_barcode(im) if decoder else None
        if decode and (not result or result.text!=target):raise ValueError(f'Falha de leitura no QR {id}')
        (out/f'carta_{id:02}.svg').write_text(svg(m));im.save(out/f'carta_{id:02}.png')
        codes.append({'id':id,'url':target,'decoded':bool(result and result.text==target),'modules':len(m),'quietZoneModules':4})
    direct=pdf(out/'quimitrilha_versos_A4.pdf',matrices)
    duplex=pdf(out/'quimitrilha_versos_duplex_A4.pdf',matrices,True)
    csv_content=io.StringIO();w=csv.writer(csv_content);w.writerow(['carta','url']);w.writerows((f'{x["id"]:02}',x['url']) for x in codes);(out/'destinos.csv').write_text(csv_content.getvalue())
    with zipfile.ZipFile(out/'quimitrilha_40_qrcodes.zip','w',zipfile.ZIP_DEFLATED) as z:
        for id in range(1,41):
            for ext in ('svg','png'):z.write(out/f'carta_{id:02}.{ext}',f'carta_{id:02}.{ext}')
        z.write(out/'destinos.csv','destinos.csv')
    report={'publicBaseUrl':base,'count':40,'decodedCount':sum(x['decoded'] for x in codes),'pageCount':4,'cardSizeMm':[100,57],'pageSizeMm':[210,297],'gapsMm':0,'quietZoneModules':4,'directOrder':direct,'duplexLongEdgeOrder':duplex,'qrCodes':codes}
    (out/'validacao_qrcodes.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    print(f'40 QR Codes gerados; {report["decodedCount"]}/40 decodificados. Dois PDFs vetoriais A4 de 4 páginas, cartas 100 × 57 mm.')
    return report

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--base-url',required=True);p.add_argument('--output',default=str(ROOT/'site/downloads'));a=p.parse_args();generate(a.base_url,a.output)
