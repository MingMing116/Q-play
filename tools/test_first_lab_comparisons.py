"""Exercise real controls, scoring, and sizing in the first four comparison labs."""
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from os import environ
from threading import Thread

from playwright.sync_api import sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


@contextmanager
def serve():
    dist = Path(__file__).resolve().parents[1] / "dist"
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(dist))) as server:
        worker = Thread(target=server.serve_forever, daemon=True)
        worker.start()
        try:
            yield f"http://127.0.0.1:{server.server_port}"
        finally:
            server.shutdown()
            worker.join()


def exercise(page, base):
    def lab(name, selector):
        page.goto(f"{base}/#{name}/2")
        page.locator(selector).wait_for(state="visible")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), name

    def read(selector):
        return page.locator(selector).inner_text()

    def click(selector):
        page.locator(selector).click()

    lab("qubit", '[data-field="task"] > h3')
    for n in range(1, 5):
        click(f'[data-qb=count][data-value="{n}"]')
        click('[data-qb=read][data-value=direct]')
        assert "큐비트 50%" in read('[data-field="task"]')
        click('[data-qb=read][data-value=undo]')
        assert "큐비트 100%" in read('[data-field="task"]')
        for _ in range(4):
            click('[data-qb=challenge]')
            quantum = read('[data-field="challengeLog"]').split('· 큐비트 ')[1].split(' · ')[0]
            assert '(맞음)' in quantum and len(quantum.split(' ')[0]) == n
    click('[data-qb=mode][data-value=linked]')
    click('[data-qb=read][data-value=undo]')
    assert '처음 숫자 0000' in read('[data-field="task"]')

    lab("dna", '[data-dn-comparison]')
    for ix, scores in enumerate([([1, 2, 2], [1, 1, 1]), ([2, 1, 1], [2, 2, 2]), ([2, 2, 2], [2, 2, 2])]):
        page.select_option('[data-select]', str(ix))
        assert "채점 전" in read('[data-dn-comparison]')
        click('[data-reveal]')
        for toggle, expected in zip([1, 0], scores):
            click(f'[data-lam="{toggle}"]')
            assert page.locator('[data-dn-comparison] tbody tr td:last-child').all_text_contents() == [f'{x} / 2' for x in expected]

    lab("seed", '.sd-engine-results')
    assert '6종' in read('.sd-scoregrid') and '3.82종' in read('.sd-scoregrid')
    click('[data-cmd=exact]')
    click('[data-loss=A]')
    assert '6종' in read('.sd-feedback')
    page.select_option('[data-sd-rounds]', '3')
    assert '5.70종' in read('.sd-scoregrid')
    page.select_option('[data-sd-goal]', 'all')
    page.select_option('[data-sd-rounds]', '1')
    assert '6.81종' in read('.sd-scoregrid') and '7종' in read('.sd-scoregrid')
    page.select_option('[data-sd-rounds]', '2')
    assert '5.55종' in read('.sd-scoregrid')

    lab("weather", '.wx-duo')
    for criterion, expected in [('0', ('0.922', '0.952')), ('1', ('1.005','0.996'))]:
        page.select_option('[data-wx-energy]', criterion)
        assert all(text in read('.wx-duo') for text in expected)
        click('[data-wx-draw]')
        assert '이번 회로 출력은' in read('[data-wx-observed]')
    page.select_option('[data-wx-phase]', '0')
    assert '0.976' in read('.wx-duo') and not read('[data-wx-observed]')
    click('.wx-int details summary')
    click('[data-wx-do=reset]')
    assert '4곳을 더' in read('.wx-local')
    click('[data-wx-do=fit]')
    assert '°C' in read('.wx-duo')


if __name__ == "__main__":
    with serve() as base, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=environ.get("QPLAY_TEST_CHROMIUM"), args=["--no-sandbox"])
        for width in [1440, 390]:
            page = browser.new_page(viewport={'width': width, 'height': 900})
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            exercise(page, base)
            assert not errors, errors
            page.close()
        browser.close()
        print("First four labs passed at 1440 px and 390 px.")
