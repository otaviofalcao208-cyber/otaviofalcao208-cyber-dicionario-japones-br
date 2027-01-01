import re
"""Integration tests, run with genuine Chromium on GitHub Actions."""
from pathlib import Path
import json
import subprocess
import sys
import time
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
CATALOG = json.loads((ROOT / 'data/catalog-v258.json').read_text())
ORIGIN = 'http://127.0.0.1:8128'
OUTPUT = ROOT / 'test-results'
OUTPUT.mkdir(exist_ok=True)
server = subprocess.Popen([sys.executable, '-m', 'http.server', '8128', '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

def check_brand(page):
    mark = page.locator('header .wordmark')
    expect(mark).to_be_visible()
    expect(page.locator('header .brand-dot')).to_be_visible()
    assert mark.evaluate("m => getComputedStyle(m).color !== getComputedStyle(m.closest('header')).backgroundColor && m.getBoundingClientRect().width > 65")

def nav(page, name, mobile):
    page.locator(f'nav button[data-go="{name}"]').click()
    page.wait_for_function("document.documentElement.scrollWidth <= innerWidth + 2")

def check_learning_cards(page, screen, theme):
    cards = page.locator(f'#{screen} .learning-card')
    expect(cards).to_have_count(6 if screen == 'home' else 7)
    expected_bg = 'rgb(255, 255, 255)' if theme == 'light' else 'rgb(29, 41, 61)'
    for card in cards.all():
        assert card.evaluate(r'''(el, bg) => {
            const title = el.querySelector('strong'), desc = el.querySelector('small');
            const icon = el.querySelector('svg'), copy = el.querySelector('.learning-copy');
            const r = el.getBoundingClientRect(), d = desc.getBoundingClientRect();
            const t = title.getBoundingClientRect(), i = icon.getBoundingClientRect();
            const luminance = color => color.match(/[\d.]+/g).slice(0,3).map(Number)
                .map(c => { c /= 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; })
                .reduce((sum,v,j) => sum + v * [.2126,.7152,.0722][j],0);
            const contrast = (a,b) => (Math.max(luminance(a),luminance(b)) + .05) / (Math.min(luminance(a),luminance(b)) + .05);
            const iconStyle = getComputedStyle(icon);
            return getComputedStyle(el).backgroundColor === bg
                && contrast(getComputedStyle(title).color, bg) >= 4.5
                && contrast(getComputedStyle(desc).color, bg) >= 4.5
                && contrast(iconStyle.color, iconStyle.backgroundColor) >= 3
                && i.right <= t.left && t.bottom <= d.top
                && d.bottom <= r.bottom && copy.scrollWidth <= copy.clientWidth + 1
                && r.right <= innerWidth + 1;
        }''', expected_bg), (screen, theme, card.inner_text())
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')


try:
    time.sleep(1)
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for mobile in (False, True):
            context = browser.new_context(viewport={'width': 390 if mobile else 1440, 'height': 844 if mobile else 950}, is_mobile=mobile, has_touch=mobile)
            errors = []
            page = context.new_page()
            page.on('pageerror', lambda error: errors.append(str(error)))
            old = [{**CATALOG[0], 'fav': True}, {'id': 'legacy-personal', 'jp': '保護試験', 'kana': 'ほごしけん', 'pt': 'teste de proteção v258', 'level': 'N3', 'category': 'Substantivos', 'fav': True}]
            page.add_init_script('''if(!localStorage.getItem('kotoba_words_v7'))localStorage.setItem('kotoba_words_v7', ''' + json.dumps(json.dumps(old, ensure_ascii=False)) + ''');''')
            page.add_init_script('''window.splashSeen = false;
                new MutationObserver((records, obs) => {
                    if(document.querySelector('#abertura .ab-wordmark')){
                        window.splashSeen = true;
                        obs.disconnect();
                    }
                }).observe(document, {subtree:true,childList:true});''')
            page.goto(ORIGIN + '/index.html?ep=11')
            assert page.evaluate("window.splashSeen")
            expect(page.locator('#abertura')).to_have_count(0,timeout=10000)
            expect(page.locator('#dailyCard')).to_be_visible(timeout=30000)
            page.wait_for_function("document.querySelector('.brand img').naturalWidth === 192")
            check_brand(page)
            expect(page.locator('meta[name="kotoba-build"]')).to_have_attribute('content', 'v260')
            expect(page.locator('#v260-goal')).to_have_text('0 de 10 atividades')
            expect(page.locator('#v260-learned')).to_have_text('0')
            page.screenshot(path=str(OUTPUT / ('inicio-mobile.png' if mobile else 'inicio-desktop.png')))
            if mobile:
                for width,height in [(320,568),(360,740),(412,810),(844,390),(390,844)]:
                    page.set_viewport_size(dict(width=width,height=height))
                    page.evaluate("window.scrollTo(0,0)")
                    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), width
                    assert page.locator('.brand').bounding_box()['y'] >= 0
                    check_learning_cards(page, 'home', page.locator('html').get_attribute('data-theme'))
                    page.screenshot(path=str(OUTPUT / f'inicio-{width}.png'))
                    page.evaluate("window.scrollTo(0,document.body.scrollHeight)")
                    page.wait_for_function("document.querySelector('#dailyCard').getBoundingClientRect().bottom <= document.querySelector('nav').getBoundingClientRect().top")
                page.evaluate("window.scrollTo(0,0)")
            # Both menus must share the app theme, readable text and aligned cards.
            original_theme = page.locator('html').get_attribute('data-theme')
            for theme in ('light', 'dark'):
                if page.locator('html').get_attribute('data-theme') != theme:
                    page.locator('#theme').click()
                check_learning_cards(page, 'home', theme)
                page.locator('#home .learning-heading').scroll_into_view_if_needed()
                page.locator('#home .learning-home').screenshot(path=str(OUTPUT / f'aprender-{theme}-{"mobile" if mobile else "desktop"}.png'))
                page.locator('#home button[data-go="activities"]').click()
                expect(page.locator('#activity-learn')).to_be_visible()
                expect(page.locator('#activity-review')).to_be_visible()
                check_learning_cards(page, 'activities', theme)
                page.screenshot(path=str(OUTPUT / f'atividades-{theme}-{"mobile" if mobile else "desktop"}.png'))
                page.locator('#activities button[data-go="home"]').click()
            if page.locator('html').get_attribute('data-theme') != original_theme:
                page.locator('#theme').click()
            page.locator('#home button[data-go="review"]').click()
            expect(page.locator('#review-answer')).to_be_visible()
            page.locator('#review-answer').click()
            page.locator('[data-grade="good"]').click()
            expect(page.locator('#v260-goal')).to_have_text('1 de 10 atividades')
            expect(page.locator('#v260-learned')).to_have_text('1')
            page.locator('header .v260-profile').click()
            expect(page.locator('#v260-cats button')).to_have_count(9)
            page.locator('#v260-name').fill('Otavio')
            page.locator('#v260-name').press('Tab')
            page.locator('#v260-cats button').nth(2).click()
            expect(page.locator('header .brand img')).to_have_attribute('src','./mascotes/02-professor.png')
            page.locator('#v260-cats button').nth(8).click()
            nav(page, 'home', mobile)
            expect(page.locator('#v260-greeting')).to_have_text('Olá, Otavio!')
            page.locator('#home button[data-go="activities"]').click()
            page.locator('#activities button[data-go="order"]').click()
            for part in [0, 1, 2]:
                page.locator(f'#order-box [data-part="{part}"]').click()
            expect(page.locator('#order-feedback')).to_have_text('Correto!')
            expect(page.locator('#v260-goal')).to_have_text('2 de 10 atividades')
            nav(page, 'dict', mobile)
            expect(page.locator('#count')).to_have_text('8815', timeout=30000)
            expect(page.locator('#offlineStatus')).to_contain_text('Offline pronto', timeout=60000)
            page.screenshot(path=str(OUTPUT / ('mobile.png' if mobile else 'desktop.png')))
            page.locator('#search').fill('学校')
            sentence = page.locator('.example-jp').filter(has_text='がっこう').first
            expect(sentence.locator('rt').filter(has_text='がっこう').first).to_be_visible()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
            page.locator('#search').fill('teste de proteção v258')
            expect(page.locator('#resultcount')).to_have_text('1')
            favorite = page.locator('#entries button[data-action="fav"]')
            expect(favorite).to_have_attribute('aria-pressed', 'true')
            favorite.click()
            expect(favorite).to_have_attribute('aria-pressed', 'false')
            page.evaluate('KotobaStore.flush()')
            page.reload()
            nav(page, 'dict', mobile)
            expect(page.locator('#count')).to_have_text('8815', timeout=30000)
            page.locator('#search').fill('teste de proteção v258')
            expect(page.locator("#resultcount")).to_have_text("1")
            expect(favorite).to_have_attribute('aria-pressed', 'false')
            assert page.evaluate('JSON.parse(localStorage.getItem("kotoba_words_v7"))[1].fav')
            favorite.click()
            expect(favorite).to_have_attribute('aria-pressed', 'true')
            page.evaluate('KotobaStore.flush()')
            nav(page, 'study', mobile)
            expect(page.locator('#c-example rt').first).to_have_text('ねこ')
            expect(page.locator('#c-jp')).to_have_text('猫')
            page.screenshot(path=str(OUTPUT / ('cafe-mobile.png' if mobile else 'cafe-desktop.png')))
            page.locator('#c-love').click()
            expect(page.locator('#c-love')).to_have_attribute('aria-pressed','true')
            page.evaluate('KotobaStore.flush()')
            nav(page,'fav',mobile)
            page.locator('#search').fill('猫')
            expect(page.locator('#entries')).to_contain_text('猫')
            nav(page,'study',mobile)
            page.locator('#c-toggle').click()
            for i in range(6):
                page.locator(f'[data-pick="{i}"]').click()
                if i == 5:
                    expect(page.locator('#c-feedback')).to_contain_text('6 de 6')
                page.locator('#c-advance').click()
            expect(page.locator('#c-lesson option')).to_have_count(7)
            page.locator('#c-lesson').select_option('1')
            expect(page.locator('#c-jp')).to_have_text('冷蔵庫')
            expect(page.locator('#c-example rt').first).to_have_text('れいぞうこ')
            expect(page.locator('#c-pins button')).to_have_count(6)
            page.locator('#c-mode').select_option('picture')
            page.locator('#c-toggle').click()
            expect(page.locator('#c-jp')).to_have_text('Geladeira')
            page.locator('#c-pins [data-pin="0"]').click()
            expect(page.locator('#c-feedback')).to_contain_text('Acertou!')
            expect(page.locator('#c-quiz-listen')).to_be_visible()
            page.locator('#c-toggle').click()
            page.locator('#c-lesson').select_option('2')
            page.locator('#c-mode').select_option('japanese')
            page.locator('#c-toggle').click()
            expect(page.locator('#c-jp')).to_have_text('Trem')
            page.locator('#c-answers [data-pick="0"]').click()
            expect(page.locator('#c-feedback')).to_contain_text('Acertou!')
            page.locator('#c-toggle').click()
            # Leave the original Café selected for the legacy offline favorite check.
            page.locator('#c-lesson').select_option('0')
            page.locator('#c-mode').select_option('translation')
            expect(page.locator('#c-love')).to_have_attribute('aria-pressed','true')
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 2')
            nav(page, 'interativo', mobile)
            lesson = page.frame_locator('#interativo iframe')
            expect(lesson.locator('#episodes option')).to_have_count(60)
            expect(lesson.locator('.line')).to_have_count(8)
            expect(lesson.locator('#vid')).to_have_attribute('src', re.compile('^blob:'))
            expect(lesson.locator('#episodes')).to_have_value('10')
            initial_theme = page.locator('html').get_attribute('data-theme')
            root = lesson.locator('html')
            expect(root).to_have_attribute('data-theme', initial_theme)
            source = lesson.locator('#vid').get_attribute('src')
            page.wait_for_function("document.querySelector('#interativo iframe').contentDocument.querySelector('video').readyState >= 1")
            lesson.locator('#vid').evaluate('el => { el.pause(); el.currentTime = 8 }')
            lesson.locator('#speed').select_option('.75')
            for theme in ('light', 'dark'):
                if page.locator('html').get_attribute('data-theme') != theme:
                    page.locator('#theme').click()
                expect(root).to_have_attribute('data-theme', theme)
                assert lesson.locator('body').evaluate('el => getComputedStyle(el).backgroundColor') == page.locator('body').evaluate('el => getComputedStyle(el).backgroundColor')
                assert lesson.locator('html').evaluate('el => getComputedStyle(el).colorScheme') == theme
                expect(lesson.locator('#episodes')).to_have_value('10')
                expect(lesson.locator('#vid')).to_have_attribute('src', source)
                assert lesson.locator('#vid').evaluate('el => el.paused && Math.abs(el.currentTime - 8) < .1 && el.playbackRate === .75')
                page.screenshot(path=str(OUTPUT / f'interativo-{theme}-{"mobile" if mobile else "desktop"}.png'))
            if page.locator('html').get_attribute('data-theme') != initial_theme:
                page.locator('#theme').click()
            expect(root).to_have_attribute('data-theme', initial_theme)
            lesson.locator('#speed').select_option('1')
            lesson.locator('#episodes').select_option('1')
            expect(lesson.locator('.line').first).to_contain_text('駅')
            expect(lesson.locator('#vid')).to_have_attribute('src', re.compile('^blob:'))
            page.screenshot(path=str(OUTPUT / ('interativo-mobile.png' if mobile else 'interativo-desktop.png')))
            for episode in ('10','36','49','50','54','58','59'):
                lesson.locator('#episodes').select_option(episode)
                expect(lesson.locator('#rounds')).to_be_visible()
                expect(lesson.locator('#vid')).to_have_attribute('src', re.compile('^blob:'))
                expect(lesson.locator('.line')).to_have_count(8)
                assert lesson.locator('.jp').first.inner_text() == lesson.locator('.jp').nth(4).inner_text()
            expect(lesson.locator('.line').first).to_contain_text('抹茶')
            expect(lesson.locator('.jp rt').first).to_have_text('まっちゃ')
            lesson.locator('#slow').click()
            expect(lesson.locator('#slow')).to_have_attribute('aria-pressed','true')
            nav(page, 'study', mobile)
            assert lesson.locator('#vid').evaluate('el => el.paused')
            context.set_offline(True)
            page.reload()
            expect(page.locator('#c-love')).to_have_attribute('aria-pressed','true',timeout=30000)
            nav(page, 'write', mobile)
            expect(page.locator('#target')).to_be_visible(timeout=30000)
            check_brand(page)
            context.set_offline(False)
            assert not errors, errors
            update = context.new_page()
            update.goto(ORIGIN + '/atualizar.html')
            expect(update.locator('#update')).to_be_visible()
            update.locator('#update').click()
            expect(update.locator('meta[name="kotoba-build"]')).to_have_attribute('content','v260')
            update.wait_for_url('**/index.html?versao=260#home', timeout=120000)
            expect(update.locator('#v260-goal')).not_to_have_text('0 de 10 atividades')
            context.close()
        browser.close()
    print('Desktop e celular: migração, busca, favoritos, Café, prática e cache offline OK')
finally:
    server.terminate()

# Also run the dedicated writing-studio checks on both viewport sizes.
subprocess.run([sys.executable, str(ROOT / 'tests/writing-studio-browser.py')], check=True)
