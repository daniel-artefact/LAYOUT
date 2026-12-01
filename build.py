import os
t=open('template.html').read()
t=t.replace('/*DROPOUT_JSON*/',open('dropout_min.json').read()).replace('/*DROPOUT26_JSON*/',open('dropout_udh26_min.json').read()).replace('/*DROPOUT26_SIDE*/',open('dropout_udh26_side.json').read()).replace('/*CORE_JS*/',open('core.js').read()).replace('/*APP_JS*/',open('app.js').read()).replace('/*DESIGNS_JS*/',open('designs.js').read())
os.makedirs('dist',exist_ok=True); open('dist/index.html','w').write(t); print(len(t))
