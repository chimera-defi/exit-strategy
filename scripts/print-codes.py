"""Regenerate the printed handoff codes with Python qrcode 8.3.1."""
from base64 import b64encode
import json
from pathlib import Path
import subprocess
import qrcode

source = """
import {chairs, share} from './practice/turn.js'
const paths = chairs.flatMap(({band:[lo,hi]}) =>
 Array.from({length:hi-lo+1},(_,i) => share(lo+i)))
console.log(JSON.stringify(paths))
"""
routes = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', source]))
codes = {}
for path in routes:
    address = 'https://chimericlabs.xyz/games/play/exit-strategy/#ride/' + path
    qr = qrcode.QRCode(version=5, error_correction=qrcode.constants.ERROR_CORRECT_M, border=4)
    qr.add_data(address)
    qr.make(fit=False)
    grid = qr.get_matrix()
    bits = ''.join('1' if c else '0' for row in grid for c in row)
    padding = (-len(bits)) % 8
    raw = int(bits + '0' * padding, 2).to_bytes((len(bits) + padding) // 8, 'big')
    codes[path] = b64encode(raw).decode('ascii')

Path('practice/print-codes.json').write_text(json.dumps(codes, indent=1) + '\n')
print(f'{len(codes)} handoffs, {len(grid)} modules including margins')
