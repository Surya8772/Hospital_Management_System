p = r"D:\Health Heaven\report_assets\build_report.py"
s = open(p, encoding='utf-8').read()
for a, b in [("max_lines=60)", "max_lines=53)"), ("max_lines=94)", "max_lines=70)"), ("max_lines=120)", "max_lines=80)"), ("max_lines=86)", "max_lines=60)"), ("max_lines=170)", "max_lines=110)"), ("max_lines=130)", "max_lines=90)"), ("max_lines=119)", "max_lines=80)"), ("max_lines=65)", "max_lines=45)"), ("max_lines=101)", "max_lines=60)"), ("max_lines=32)", "max_lines=25)"), ("max_lines=40)", "max_lines=30)"), ("max_lines=114)", "max_lines=60)"), ("max_lines=30)", "max_lines=23)"), ("max_lines=43)", "max_lines=30)")]:
    s = s.replace(a, b)
a1 = s.index("'A.1")
idx = s.rindex("code_file(", 0, a1)
end = s.index("# ---------- finalise ----------")
new_block = """code_file(f'{ROOT}\\\\server\\\\controllers\\\\authController.js', 'A.1 authController.js (excerpt)', max_lines=90)
code_file(f'{ROOT}\\\\server\\\\models\\\\User.js', 'A.2 User.js', max_lines=74)
code_file(f'{ROOT}\\\\server\\\\models\\\\AmbulanceRequest.js', 'A.3 AmbulanceRequest.js', max_lines=67)
code_file(f'{ROOT}\\\\server\\\\utils\\\\ApiError.js', 'A.4 ApiError.js', max_lines=40)
code_file(f'{ROOT}\\\\server\\\\utils\\\\jwt.js', 'A.5 jwt.js', max_lines=49)
code_file(f'{ROOT}\\\\server\\\\config\\\\db.js', 'A.6 db.js', max_lines=25)
code_file(f'{ROOT}\\\\client\\\\src\\\\context\\\\NotificationContext.jsx', 'A.7 NotificationContext.jsx', max_lines=86)
code_file(f'{ROOT}\\\\server\\\\tests\\\\api.test.js', 'A.8 api.test.js (excerpt)', max_lines=110)
pagebreak()

"""
s = s[:idx] + new_block + s[end:]
open(p, 'w', encoding='utf-8').write(s)
print('patched ok')
