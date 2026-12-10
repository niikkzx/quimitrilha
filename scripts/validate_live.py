"""Verify all public routes and the exact published card dataset, without browser login."""
from pathlib import Path
import argparse,json,time
from concurrent.futures import ThreadPoolExecutor
from urllib.request import urlopen, Request
ROOT=Path(__file__).resolve().parents[1]
def fetch(url):
    last=None
    for attempt in range(4):
        try:
            with urlopen(Request(url,headers={'User-Agent':'QUIMITRILHA-Validation/1.0'}),timeout=30) as r:
                if r.status!=200:raise ValueError(f'HTTP {r.status}')
                return r.read().decode('utf-8'),r.geturl()
        except Exception as e:last=e;time.sleep(2)
    raise RuntimeError(f'{url}: {last}')
def main(base,output):
    base=base.rstrip('/')+'/'
    expected=json.loads((ROOT/'site/data/cards.json').read_text())
    raw,_=fetch(base+'data/cards.json');assert json.loads(raw)==expected,'Banco publicado diverge da fonte validada.'
    def verify(id):
        target=f'{base}carta/{id:02}/?jogo=1';body,final=fetch(target)
        assert f'data-page="card-{id}"' in body, f'Carta {id} recebeu página incorreta ou tela de login'
        assert 'assets/app.js' in body
        return {'id':id,'url':target,'finalUrl':final,'http':200,'correctPage':True}
    with ThreadPoolExecutor(max_workers=5) as pool: routes=list(pool.map(verify,range(1,41)))
    report={'publicBaseUrl':base,'routesVerified':len(routes),'datasetMatchesSource':True,'routes':routes}
    Path(output).write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print('40/40 URLs públicas retornaram a carta correta. Banco publicado corresponde à fonte validada.')
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--base-url',required=True);p.add_argument('--output',default=str(ROOT/'output/validacao_publicacao.json'));a=p.parse_args();Path(a.output).parent.mkdir(parents=True,exist_ok=True);main(a.base_url,a.output)
