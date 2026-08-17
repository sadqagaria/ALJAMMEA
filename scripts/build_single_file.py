from pathlib import Path
import base64

ROOT = Path(__file__).resolve().parents[1]
html = (ROOT / 'index.html').read_text(encoding='utf-8')
css = (ROOT / 'assets/css/style.css').read_text(encoding='utf-8')
quran = (ROOT / 'assets/js/data/quran-data.js').read_text(encoding='utf-8')
pages = (ROOT / 'assets/js/data/mushaf-pages.js').read_text(encoding='utf-8')
app = (ROOT / 'assets/js/app.js').read_text(encoding='utf-8')
logo = base64.b64encode((ROOT / 'assets/images/logo.png').read_bytes()).decode('ascii')
logo_uri = f'data:image/png;base64,{logo}'

html = html.replace('  <link rel="manifest" href="manifest.webmanifest">\n', '')
html = html.replace('  <link rel="icon" href="assets/images/logo.png">\n', '')
html = html.replace('<link rel="stylesheet" href="assets/css/style.css">', f'<style>\n{css}\n</style>')
html = html.replace('src="assets/images/logo.png"', 'data-logo src=""')
html = html.replace('<body>', f'<body>\n  <script>window.ALJAME_LOGO={logo_uri!r};</script>')
html = html.replace('  <script src="assets/js/data/quran-data.js"></script>\n  <script src="assets/js/data/mushaf-pages.js"></script>\n  <script src="assets/js/app.js"></script>', f'  <script>document.querySelectorAll("[data-logo]").forEach(function(img){{img.src=window.ALJAME_LOGO}});</script>\n  <script>\n{quran}\n</script>\n  <script>\n{pages}\n</script>\n  <script>\n{app}\n</script>')
html = html.replace('<title>الجامع لكلام الجامع</title>', '<title>الجامع لكلام الجامع — النسخة المستقلة</title>')
html = html.replace('</head>', '  <meta name="application-name" content="الجامع لكلام الجامع">\n</head>')
(ROOT / 'aljame_single.html').write_text(html, encoding='utf-8')
print(ROOT / 'aljame_single.html')
