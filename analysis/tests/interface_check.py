"""Run with Python and Playwright Chromium. Optional CHROMIUM_PATH overrides the browser."""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check_study(page, url):
    page.goto(url + "#home")
    page.click(".bench-tabs button:nth-child(2)")
    page.click(".slope-line button")
    assert "0.759" in page.inner_text(".demo-1 .measure")
    page.click(".bench-tabs button:nth-child(3)")
    page.click('[data-rate="10"]')
    assert "50.0%" in page.inner_text(".demo-2 .hint")
    page.click(".bench-tabs button:nth-child(2)")
    assert "49.69" in page.inner_text(".slope-line output")
    page.click(".bench-tabs button:nth-child(1)")
    page.click('[data-size="30"]')
    assert "0.53" in page.inner_text("#reading")

    # A lesson bookmark and free text should survive a reload without HTML evaluation.
    page.goto(url + "#topics/12/maths")
    page.click('[data-mark="12-2"]')
    page.click(".note-entry summary")
    note = "RSS is a sum of squares. <b>Keep this literal</b>"
    page.fill(".note-entry textarea", note)
    page.click(".notes-row a")
    page.wait_for_selector(".book-items .fcard")
    assert page.locator(".book-items .fcard").count() == 53
    assert page.locator(".katex-error").count() == 0
    page.fill(".book-filters input", "Bayes' rule")
    assert page.locator(".fcard:visible").count() == 1
    page.click('[data-mode="saved"]')
    page.wait_for_selector('[data-mode="saved"][aria-current]')
    assert page.locator(".fcard:visible").count() == 1
    assert "Residual sum of squares" in page.inner_text(".fcard:visible")
    page.click('[data-mode="notes"]')
    page.wait_for_selector(".note-entry textarea:visible")
    page.reload()
    assert page.input_value(".note-entry textarea:visible") == note
    with page.expect_download() as dl:
        page.click("[data-download]")
    data = Path(dl.value.path()).read_text()
    assert note in data and "Residual sum of squares" in data and "Log odds" not in data

    # Daily, review and topic sets remember the chosen response, even if we leave mid-round.
    page.goto(url + "#exams")
    page.click('.practice-head a[href="#practice/daily"]')
    page.click('[data-answer="1"]')
    page.wait_for_selector(".reason.incorrect")
    page.reload()
    page.wait_for_selector(".reason.incorrect")
    page.click("[data-next]")
    for _ in range(2):
        page.click('[data-answer="0"]')
        page.wait_for_selector(".reason.correct")
        page.click("[data-next]")
    assert "2 of 3 correct" in page.inner_text(".round-box h1")
    page.click('.round-box a[href="#practice/review"]')
    page.click('[data-answer="0"]')
    page.click("[data-next]")
    assert "1 of 1 correct" in page.inner_text(".round-box h1")
    page.click('.round-box a[href="#exams"]')
    assert "3/60" in page.inner_text(".practice-map")
    page.select_option(".quick-links select", "t12")
    page.wait_for_selector(".choices")
    assert "salary" in page.inner_text(".round-box h1")
    page.goto(url + "#practice/mixed")
    page.wait_for_selector(".round-progress i:nth-child(5)")
    assert page.evaluate("new Set(Studio.progress.rounds.mixed.keys).size") == 5
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")


def check(browser, url, width):
    errors = []
    page = browser.new_page(viewport={"width": width, "height": 840}, reduced_motion="reduce")
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    # Test the course independently from the shared assistant and external services.
    page.route("https://**", lambda route: route.abort())
    page.set_default_timeout(10000)
    check_study(page, url)
    page.goto(url)
    page.click('[data-size="30"]')
    assert "0.53" in page.inner_text("#reading")
    page.click("#theme")
    page.reload()
    page.wait_for_selector('html[data-theme="dark"] .front')
    if width < 925:
        page.click("#nav-toggle")
    page.click(".sections summary")
    page.click('[data-nav="topics"]')
    page.wait_for_selector(".unit")
    assert page.locator(".unit .lesson").count() == 20
    page.click('a.lesson[href="#topics/12"]')
    page.click("[data-to=watch]")
    page.click('[data-choice="1"]')
    assert "Exactly" in page.inner_text(".forecast p")
    page.click(".sim .pin")
    page.click(".sim .expand")
    page.click('body.lab-open [data-b="1"]')
    page.wait_for_function("document.querySelector('.interpretation').textContent.includes('75.9%')")
    assert "0.759" in page.inner_text(".compare")
    page.keyboard.press("Escape")
    answer = page.evaluate("TOPICS[12].quiz.answer")
    page.click(f'.quiz [data-i="{(answer + 1) % 4}"]')
    page.click(".quiz .retry")
    page.click(f'.quiz [data-i="{answer}"]')
    page.click(".wordmark")
    page.wait_for_selector(".journey")
    page.reload()
    assert "1 of 20" in page.inner_text(".journey").lower()
    page.goto(url + "#labs/binomial")
    page.click(".lab-guide button:nth-child(2)")
    page.click(".laboratory .pin")
    page.click(".laboratory .expand")
    page.locator(".controls input[type=range]").first.press("ArrowRight")
    page.wait_for_selector(".compare b")
    page.click(".expand")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    answer = page.evaluate("LEARN.binomial.quiz.answer")
    page.click(f'.quiz [data-i="{(answer + 1) % 3}"]')
    page.click(".quiz .retry")
    page.click(f'.quiz [data-i="{answer}"]')
    page.goto(url + "#exams")
    assert "1/15" in page.inner_text(".practice-map")
    page.goto(url + "#start")
    page.click('#ch0 [data-b="2"]')
    page.wait_for_function("document.querySelector('#ch0 .readout b').innerText==='1,000'")
    page.goto(url + "#exams/ps1")
    page.click(".part [data-pick]")
    page.wait_for_selector(".part.done")
    page.goto(url + "#code")
    page.click("[data-reset]")
    page.wait_for_selector(".codepage")
    if width > 925:
        page.click("[data-run]")
        page.wait_for_selector(".codestat.ok", timeout=45000)
        assert "1.73" in page.inner_text(".codeout")
    page.click("[data-search]")
    page.fill(".skbox input", "linear regression")
    page.click('.skres a[href="#topics/12"]')
    page.wait_for_selector(".tp")
    page.goto(url + "#datasets/p04")
    page.wait_for_selector(".dsbody-facts .tile")
    assert not errors, errors
    page.close()
    print(f"Passed at {width}px")


if __name__ == "__main__":
    docs = Path(__file__).resolve().parents[2] / "docs"
    handler = partial(Handler, directory=str(docs))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"))
        try:
            for width in (1280, 390):
                check(browser, f"http://127.0.0.1:{server.server_port}/", width)
        finally:
            browser.close()
            server.shutdown()
