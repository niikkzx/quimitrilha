from pathlib import Path
import sys,json
from print_cards import public_base,generate
ROOT=Path(__file__).resolve().parents[1]
base=public_base(sys.argv[1])
generate(base,ROOT/'site/downloads')
p=ROOT/'site/data/source-manifest.json';data=json.loads(p.read_text());data['publicBaseUrl']=base;data['printAssetsAvailable']=True;p.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
