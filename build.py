import base64
from pathlib import Path

root = Path(__file__).parent
html = (root / 'src' / 'template.html').read_text(encoding='utf-8')
css = (root / 'src' / 'style.css').read_text(encoding='utf-8')
app = (root / 'src' / 'app.js').read_text(encoding='utf-8')
assets = (root / 'assets-data.js').read_text(encoding='utf-8')
three = (root / 'three.min.js').read_text(encoding='utf-8')

logo = base64.b64encode((root / 'logo_mark_bold.png').read_bytes()).decode('ascii')
font = base64.b64encode((root / 'saira-subset.ttf').read_bytes()).decode('ascii')
logo_uri = 'data:image/png;base64,' + logo

css = css.replace('__FONT__', 'data:font/ttf;base64,' + font)
html = html.replace('__CSS__', css)
html = html.replace('__LOGO__', logo_uri)
html = html.replace('__ASSETS__', assets)
html = html.replace('__THREE__', three)
html = html.replace('__APP__', app)

mit = """Three.js r160
Copyright (c) 2010-2024 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE."""
ofl_path = root.parent.parent / '.dsh' / 'skills' / 'endfield-ui' / 'templates' / 'flutter' / 'fonts' / 'Saira-OFL.txt'
if not ofl_path.exists():
    ofl_path = __import__('pathlib').Path.home() / '.dsh' / 'skills' / 'endfield-ui' / 'templates' / 'flutter' / 'fonts' / 'Saira-OFL.txt'
ofl = ofl_path.read_text(encoding='utf-8') if ofl_path.exists() else 'Saira — SIL Open Font License 1.1. https://openfontlicense.org/'
licenses = '<script type="text/plain" id="third-party-licenses" hidden>\n' + mit + '\n\n' + ofl + '\n</script>\n'
html = html.replace('</body>', licenses + '</body>')

out = root / 'm-lok-relief-editor.html'
out.write_text(html, encoding='utf-8')
index = root / 'index.html'
index.write_text(html, encoding='utf-8')
for path in (out, index):
    print(path)
    print('bytes:', path.stat().st_size)
for token in ['__CSS__', '__LOGO__', '__ASSETS__', '__THREE__', '__APP__', '__FONT__']:
    print(token, 'remaining:', token in html)
