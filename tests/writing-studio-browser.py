"""Browser regression for the integrated writing studio (desktop, mobile, offline)."""
from pathlib import Path
import os
import subprocess
import sys
import time
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
PORT = 8136
ORIGIN = f"http://127.0.0.1:{PORT}"
server = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1"], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    time.sleep(0.6)
    with sync_playwright() as p:
        options = {"executable_path": os.environ["KOTOBA_CHROMIUM"]} if os.environ.get("KOTOBA_CHROMIUM") else {}
        browser = p.chromium.launch(**options)
        for mobile in (False, True):
            context = browser.new_context(viewport={"width":390 if mobile else 1440,"height":844 if mobile else 950},is_mobile=mobile,has_touch=mobile)
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.goto(ORIGIN + "/pratica.html")
            expect(page.locator("#target")).to_have_text("学")
            expect(page.locator("nav button[data-go=write]")).to_have_attribute("aria-current","page")
            expect(page.locator("#related-vocab ruby").first).to_contain_text("学校")
            expect(page.locator("#related-vocab rt").first).to_have_text("がっこう")
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 2")
            for theme in ("light","dark"):
                if page.locator("html").get_attribute("data-theme") != theme:
                    page.locator("#theme").click()
                expect(page.locator("html")).to_have_attribute("data-theme",theme)
                assert page.locator("#detail-panel").evaluate("el => getComputedStyle(el).backgroundColor") == ("rgb(255, 255, 255)" if theme=="light" else "rgb(29, 41, 61)")
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 2")
            page.get_by_role("button",name="Praticar 学校",exact=True).click()
            expect(page.locator("#word-sequence button")).to_have_count(2)
            page.locator("#nextChar").click()
            expect(page.locator("#target")).to_have_text("校")
            page.locator("[data-view=characters]").click()
            page.locator("#character-search").fill("一")
            expect(page.locator("#characters .tile")).to_have_count(1)
            page.locator("#characters .tile").click()
            expect(page.locator("#target")).to_have_text("一")
            page.locator("#pad").scroll_into_view_if_needed()
            box = page.locator("#pad").bounding_box()
            assert box and box["width"] > 100
            page.mouse.move(box["x"]+box["width"]*.1,box["y"]+box["height"]*.51)
            page.mouse.down()
            page.mouse.move(box["x"]+box["width"]*.9,box["y"]+box["height"]*.46,steps=15)
            page.mouse.up()
            page.locator("#assess").click()
            expect(page.locator("#evaluation")).to_contain_text("Semelhança geométrica")
            expect(page.locator("#evaluation .stroke-result")).to_have_count(1)
            page.locator("#saveDrawing").click()
            page.locator("#done").click()
            page.locator("[data-view=progress]").click()
            expect(page.locator("#attempt-total")).to_have_text("1")
            expect(page.locator("#journal-count")).to_have_text("1")
            expect(page.locator("#journal-grid button.journal-preview")).to_have_count(1)
            expect(page.locator("#offlineStatus")).to_contain_text("Offline pronto",timeout=60000)
            context.set_offline(True)
            page.reload()
            expect(page.locator("#target")).to_have_text("学")
            page.locator("[data-view=progress]").click()
            expect(page.locator("#journal-count")).to_have_text("1")
            expect(page.locator("#attempt-total")).to_have_text("1")
            page.locator("nav button[data-go=home]").click()
            expect(page.locator("#home")).to_be_visible(timeout=30000)
            assert not errors, errors
            context.close()
            print("Escrita", "mobile" if mobile else "desktop", "OK: furigana, tema, palavras, traços, progresso e offline.",flush=True)
        browser.close()
finally:
    server.terminate()
