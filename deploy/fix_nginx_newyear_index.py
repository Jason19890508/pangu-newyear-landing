# -*- coding: utf-8 -*-
"""修正 /newyear/ 首页 location：alias 指向文件会被 index 指令拼成 index.htmlindex.html"""
p = '/etc/nginx/conf.d/mooto.conf'
s = open(p, encoding='utf-8').read()

old = (
    "    location = /newyear/ {\n"
    "        alias /var/www/mooto-newyear/index.html;\n"
    "        default_type text/html;\n"
    "        add_header Cache-Control \"no-cache\";\n"
    "    }\n"
)
new = (
    "    location = /newyear/ {\n"
    "        root /var/www;\n"
    "        try_files /mooto-newyear/index.html =404;\n"
    "        default_type text/html;\n"
    "        add_header Cache-Control \"no-cache\";\n"
    "    }\n"
)
if old in s:
    s = s.replace(old, new)
    open(p, 'w', encoding='utf-8').write(s)
    print('fixed')
elif new in s:
    print('already fixed')
else:
    raise SystemExit('anchor not found')
