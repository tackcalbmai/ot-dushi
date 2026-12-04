#!/usr/bin/env python3
"""Prepare approved, standalone ChatGPT photographs without upscaling or cropping.
Usage: python prepare.py manifest.json output-directory
Requires Pillow. Visual review is an explicit input, not an automated claim.
"""
import argparse, base64, hashlib, io, json, re
from pathlib import Path
from PIL import Image, ImageOps


def dhash(image):
    p = list(image.convert('L').resize((9, 8), Image.Resampling.LANCZOS).getdata())
    return sum((p[y*9+x] > p[y*9+x+1]) << (y*8+x) for y in range(8) for x in range(8))


def prepare(manifest, source_dir, output):
    output.mkdir(parents=True, exist_ok=True)
    batch = manifest['batch']
    if not re.fullmatch(r'\d{4}-\d{2}-\d{2}-[a-z0-9-]+', batch):
        raise ValueError('Invalid batch ID')
    items, seen_ids, seen_hashes = [], set(), []
    for row in manifest['items']:
        if row.get('approved') is not True:
            continue
        ident = row['id']
        if not re.fullmatch(r'photo-[a-z0-9-]+', ident) or ident in seen_ids:
            raise ValueError(f'Invalid or repeated id: {ident}')
        if row['action'] not in ('add','replace') or row['card']['section'] not in ('greeting','design'):
            raise ValueError(f'Invalid action or section: {ident}')
        tags = row['card'].get('photoTags', [])
        if not isinstance(tags, list) or not tags or len(set(tags)) != len(tags) or any(not isinstance(t,str) or not re.fullmatch(r'[a-z][a-z-]*',t) for t in tags):
            raise ValueError(f'Missing or invalid visual tags: {ident}')
        with Image.open(source_dir / row['file']) as src:
            if getattr(src,'n_frames',1) != 1:
                raise ValueError(f'Expected static photo: {ident}')
            im = ImageOps.exif_transpose(src).convert('RGB')
        w,h = im.size
        if min(w,h) < 1000:
            raise ValueError(f'Below minimum native resolution: {ident}, {w}x{h}')
        ph = dhash(im)
        if any((ph ^ other).bit_count() <= 5 for other in seen_hashes):
            raise ValueError(f'Possible near duplicate in batch: {ident}')
        seen_hashes.append(ph); seen_ids.add(ident)
        stream = io.BytesIO(); im.save(stream, 'WEBP', quality=91, method=6)
        data = stream.getvalue()
        sha = hashlib.sha1(f'blob {len(data)}\0'.encode()+data).hexdigest()
        asset = f'/templates/photos/{batch}/{ident[6:]}.webp'
        card = dict(row['card'], id=ident, asset=asset, thumb=asset, nativeSize=[w,h], digitalOnly=False, newPhoto=True, kind='design',layout='design', rights='original-image',price=0,composition='photo',source='Original full-frame photograph generated in ChatGPT')
        item = {'action':row['action'],'card':card,'sha':sha,'bytes':len(data),'dhash':f'{ph:016x}','base64':base64.b64encode(data).decode()}
        (output/(ident+'.webp')).write_bytes(data)
        items.append(item)
    if not items: raise ValueError('No approved photos')
    for i,item in enumerate(items):
        (output/f'transfer-{i}.txt').write_text(json.dumps(item,ensure_ascii=False),encoding='utf-8')
    summary = {'batch':batch,'items':[{k:v for k,v in x.items() if k!='base64'} for x in items]}
    (output/'prepared.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2),encoding='utf-8')
    print(json.dumps({'approved':len(items),'new':sum(x['action']=='add' for x in items),'replaced':sum(x['action']=='replace' for x in items),'bytes':sum(x['bytes'] for x in items)},ensure_ascii=False))

if __name__ == '__main__':
    ap=argparse.ArgumentParser(); ap.add_argument('manifest',type=Path); ap.add_argument('output',type=Path); a=ap.parse_args()
    m=json.loads(a.manifest.read_text(encoding='utf-8')); prepare(m,a.manifest.parent,a.output)
