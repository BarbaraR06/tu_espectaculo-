import json
from datetime import date, datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

EVENTS_FILE = Path('src/data/eventos.json')
IMAGE_DIR = Path('public/event-images')

today = datetime.now(ZoneInfo('America/Argentina/Buenos_Aires')).date()
cutoff = today - timedelta(days=30)

events = json.loads(EVENTS_FILE.read_text(encoding='utf-8'))
kept = []
removed = []

for event in events:
    try:
        event_date = date.fromisoformat(event['date'])
    except (KeyError, TypeError, ValueError):
        print(f"Se conserva un evento con fecha inválida: {event.get('id', '(sin id)')}")
        kept.append(event)
        continue

    if event_date < cutoff:
        removed.append(event)
    else:
        kept.append(event)

if not removed:
    print('No hay eventos vencidos para eliminar.')
    raise SystemExit(0)

EVENTS_FILE.write_text(
    f'{json.dumps(kept, ensure_ascii=False, indent=2)}\n',
    encoding='utf-8',
)

for event in removed:
    image = event.get('image', '')
    if isinstance(image, str) and image.startswith('/event-images/'):
        filename = Path(image).name
        target = IMAGE_DIR / filename
        if target.parent == IMAGE_DIR and target.is_file():
            target.unlink()

print(f'Se eliminaron {len(removed)} eventos anteriores a {cutoff.isoformat()}.')