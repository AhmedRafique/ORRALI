import os
import re

files = [
    'App.tsx',
    'src/errorBoundary.tsx',
]

for d in ['src/components', 'src/personas', 'src/world', 'src/screens', 'src/screens/verticalSlice']:
    for fn in sorted(os.listdir(d)):
        if fn.endswith('.tsx'):
            files.append(os.path.join(d, fn).replace(chr(92), '/'))

files.sort()

print('Auditing ' + str(len(files)) + ' UI files...\n')

HEX_REGEX = re.compile(r'#([0-9A-Fa-f]{3,8})\b')

reports = []

for file in files:
    with open(file, 'r', encoding='utf-8') as f_in:
        content = f_in.read()

    consumes_theme = 'useTheme' in content or 'ThemeContext' in content
    uses_tokens = 'palette.' in content or 'tokens.' in content
    has_static_c = bool(re.search(r'^(const\s+C\s*[:=]\s*\{)', content, re.MULTILINE))
    has_animated = any(k in content for k in ['Animated.', 'createFadeAnimation', 'createSlideUpAnimation', 'createPhaseEntrance'])
    has_reduced_motion = 'reducedMotion' in content or 'useMotion' in content

    hex_matches = []
    for line in content.splitlines():
        trimmed = line.strip()
        if trimmed.startswith('//') or trimmed.startswith('/*') or trimmed.startswith('*'):
            continue
        for match in HEX_REGEX.finditer(line):
            hex_matches.append(match.group(0).upper())

    unique_hexes = sorted(list(set(hex_matches)))

    status = 'Implemented'
    if not consumes_theme or has_static_c or (has_animated and not has_reduced_motion):
        status = 'Partial'

    reports.append({
        'file': file,
        'consumes_theme': consumes_theme,
        'uses_tokens': uses_tokens,
        'has_static_c': has_static_c,
        'has_animated': has_animated,
        'has_reduced_motion': has_reduced_motion,
        'hex_count': len(hex_matches),
        'unique_hexes': unique_hexes,
        'status': status,
    })

print('| File | Consumes ThemeContext | Semantic Tokens | Remaining Hardcoded Colors | Reduced Motion | Status |')
print('|---|---|---|---|---|---|')
for r in reports:
    anim = 'None'
    if r['has_animated']:
        anim = 'Guarded' if r['has_reduced_motion'] else 'Unguarded'
    c_theme = 'Yes' if r['consumes_theme'] else 'No'
    u_tokens = 'Yes' if r['uses_tokens'] else 'No'
    hex_str = str(r['hex_count']) + ' (' + str(len(r['unique_hexes'])) + ' unique)'
    print('| ' + r['file'] + ' | ' + c_theme + ' | ' + u_tokens + ' | ' + hex_str + ' | ' + anim + ' | ' + r['status'] + ' |')

unmigrated = [r for r in reports if r['status'] == 'Partial']
print('\nTotal files: ' + str(len(reports)))
print('Needs migration: ' + str(len(unmigrated)))
print('\nFiles needing migration:')
for u in unmigrated:
    anim = 'none'
    if u['has_animated']:
        anim = 'guarded' if u['has_reduced_motion'] else 'UNGUARDED'
    print(' - ' + u['file'] + ' (theme: ' + str(u['consumes_theme']) + ', staticC: ' + str(u['has_static_c']) + ', anim: ' + anim + ', hexes: ' + str(u['hex_count']) + ')')
