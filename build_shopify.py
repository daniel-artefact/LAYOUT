"""Build the Shopify version of LAYOUT, the same way DATUM is shipped:
dist/shopify/layout-v1.js is one file to upload to Shopify Content > Files; sections/layout.liquid loads it from its Script URL setting.
The bundle puts the whole app in an iframe (srcdoc) inside <layout-app>, so theme styles and app styles cannot touch each other."""
import os, re, json, sys
VERSION = sys.argv[1] if len(sys.argv) > 1 else 'v1'
t = open('template.html').read()
notice = re.search(r'<!--\n(.*?)\n-->', t, re.S).group(1)
doc = (t.replace('/*DROPOUT_JSON*/', open('dropout_min.json').read().strip())
        .replace('/*DROPOUT26_JSON*/', open('dropout_udh26_min.json').read().strip())
        .replace('/*DROPOUT26_SIDE*/', '{}')  # side views are stored for later and not drawn yet: left out of the web build
        .replace('/*CORE_JS*/', open('core.js').read()).replace('/*APP_JS*/', open('app.js').read())
        .replace('/*ACCOUNT_JS*/', '').replace('/*CLOUD_URL*/', '').replace('/*CLOUD_KEY*/', ''))  # accounts are not in the Shopify build yet
assert '/*' + 'DROPOUT' not in doc
payload = json.dumps(doc).replace('</', '<\\/')
js = '/*\n' + notice + '\n*/\n' + '''(function () {
  var DOC = %s;
  function mount(host) {
    if (host.querySelector('iframe')) return;
    var f = document.createElement('iframe');
    f.title = 'LAYOUT, chainstay layout tool';
    f.setAttribute('style', 'display:block;width:100%%;height:100%%;border:0;background:#161513');
    f.srcdoc = DOC;
    host.appendChild(f);
  }
  function run() { Array.prototype.forEach.call(document.querySelectorAll('layout-app'), mount); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  document.addEventListener('shopify:section:load', run);
})();
''' % payload
os.makedirs('dist/shopify', exist_ok=True)
for f in os.listdir('dist/shopify'): os.remove('dist/shopify/' + f)
name = 'layout-' + VERSION + '.js'
open('dist/shopify/' + name, 'w').write(js)
open('dist/shopify/layout.liquid', 'w').write(open('shopify/layout.liquid').read())
open('dist/shopify/page.layout.json', 'w').write(open('shopify/page.layout.json').read())
print(name, os.path.getsize('dist/shopify/' + name), 'bytes')
