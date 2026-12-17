"""Render the book chapter from the same records as the map and notebook."""

from html import escape
import json
from pathlib import Path


def append_records(app, docname, source):
    if docname != "historical-record":
        return
    data = Path(app.srcdir).parent / "data" / "outbreaks.json"
    app.env.note_dependency(str(data))
    stops = json.loads(data.read_text(encoding="utf-8"))
    lines = [source[0]]
    for stop in sorted(stops, key=lambda row: row["year"]):
        lines.extend([
            "", f"## {stop['period']} · {stop['title']}", "",
            f"**{stop['location']}**", "", stop["summary"], "",
            f"**Evidence.** {stop['evidence']}", "",
        ])
        for reference in stop["sources"]:
            url = escape(reference["url"], quote=True)
            label = escape(reference["label"])
            lines.append(f'- <a href="{url}">{label}</a>')
    source[0] = "\n".join(lines) + "\n"


def setup(app):
    app.connect("source-read", append_records)
    return {"parallel_read_safe": True}
