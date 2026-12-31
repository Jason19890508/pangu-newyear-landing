# -*- coding: utf-8 -*-
"""在 mooto.conf 的 location / 之前插入 /newyear/ 静态站配置（幂等）"""
p = '/etc/nginx/conf.d/mooto.conf'
s = open(p, encoding='utf-8').read()
if 'location = /newyear' in s:
    print('already inserted')
else:
    anchor = '    location / {\n'
    block = (
        "    # PANGU SPORTS 元旦活动落地页（独立静态站，文件在 /var/www/mooto-newyear，独立于 Mooto 应用）\n"
        "    # ^~ 抢在 location / 的预渲染 rewrite 之前：微信等抓取 UA 也直接拿静态页，不进预渲染\n"
        "    location = /newyear {\n"
        "        return 301 /newyear/;\n"
        "    }\n"
        "    location = /newyear/ {\n"
        "        alias /var/www/mooto-newyear/index.html;\n"
        "        default_type text/html;\n"
        "        add_header Cache-Control \"no-cache\";\n"
        "    }\n"
        "    location ^~ /newyear/ {\n"
        "        alias /var/www/mooto-newyear/;\n"
        "        expires 7d;\n"
        "        add_header Cache-Control \"public, max-age=604800\";\n"
        "    }\n"
        "\n"
    )
    i = s.index(anchor)
    s = s[:i] + block + s[i:]
    open(p, 'w', encoding='utf-8').write(s)
    print('inserted')
