"""Check the published directory under /Q-play/ and its downloadable offline copy."""

from functools import partial
from hashlib import sha256
from http.server import ThreadingHTTPServer
from pathlib import Path
from shutil import which
from sys import argv
from tempfile import TemporaryDirectory
from threading import Thread

from playwright.sync_api import expect, sync_playwright

from test_first_lab_comparisons import QuietHandler, exercise


def check_site(page, base):
    page.goto(base)
    expect(page.locator("#cards .card")).to_have_count(12)
    labs = page.locator("#cards .card").evaluate_all("cards => cards.map(a => a.hash)")
    for lab in labs:
        page.goto(base + lab)
        expect(page.locator(f'video[data-film-id="{lab[1:]}"]')).to_be_visible()
        page.goto(base + lab + "/2")
        expect(page.locator(f'[aria-labelledby="{lab[1:]}-experiment"] .experiment-host')).to_be_visible()

    page.goto(base + "#learn")
    links = page.locator("#learn-view .learn-catalogue a")
    expect(links).to_have_count(10)
    for chapter in links.evaluate_all("links => links.map(a => a.hash)"):
        page.goto(base + chapter)
        page.wait_for_function("""slug => {
            const article = document.querySelector('#learn-view .learn-article');
            return article && article.querySelector('img')?.naturalWidth > 0
                && document.querySelector('#learn-view .learn-desktop [aria-current]')?.hash === slug;
        }""", arg=chapter)

    page.goto(base + "#bakery")
    page.locator("[data-bk-job]").first.click()
    page.locator('[data-bk-lane="0"]').click()
    expect(page.locator('[data-bk-field="count"]')).to_contain_text("1 / 5")
    page.goto(base + "#forensics")
    page.locator('[data-source="A"]').click()
    page.locator('.qf-scan').press("Enter")
    expect(page.locator('.qf-book [data-field="count"]')).to_contain_text("1 / 6")

    page.goto(base + "#intro")
    video = page.locator('#intro video')
    video.evaluate("async video => { video.muted = true; await video.play(); }")
    page.wait_for_function("document.querySelector('#intro video').currentTime > 0.1")
    video.evaluate("video => video.pause()")
    page.locator(".q-tutor-launch").click()
    question = page.locator("dialog[open] .q-tutor-input:visible")
    question.fill("큐비트는 뭔가요?")
    question.press("Enter")
    expect(page.locator("dialog[open] .q-tutor-answer").last).to_contain_text("큐비트")
    page.locator("dialog[open] .q-tutor-close:visible").click()


def verify(browser, base, offline, temp):
    errors = []
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda response: errors.append(response.url) if response.status >= 400 else None)
    check_site(page, base)
    page.goto(base + "#guide")
    with page.expect_download() as event:
        page.locator("#offline-download button").click()
    saved = temp / "download.html"
    event.value.save_as(saved)
    assert sha256(saved.read_bytes()).digest() == sha256(offline.read_bytes()).digest()
    print("Web checks and download integrity passed")
    page.context.set_offline(True)
    check_site(page, saved.as_uri())
    assert not errors, errors
    print("Offline checks passed")
    page.close()

    for width in [1440, 390]:
        page = browser.new_page(viewport={"width": width, "height": 900})
        page.on("pageerror", lambda error: errors.append(str(error)))
        exercise(page, base.rstrip("/"))
        assert not errors, errors
        page.close()
        print(f"Four comparison labs passed at {width}px")


if __name__ == "__main__":
    with TemporaryDirectory() as root, sync_playwright() as pw:
        temp = Path(root)
        (temp / "Q-play").symlink_to(Path(__file__).resolve().parents[1] / "dist", target_is_directory=True)
        handler = partial(QuietHandler, directory=root)
        with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
            thread = Thread(target=server.serve_forever, daemon=True)
            thread.start()
            try:
                browser = pw.chromium.launch(executable_path=which("google-chrome") or which("chromium"))
                verify(browser, f"http://127.0.0.1:{server.server_port}/Q-play/", Path(argv[1]), temp)
                browser.close()
            finally:
                server.shutdown()
                thread.join()
