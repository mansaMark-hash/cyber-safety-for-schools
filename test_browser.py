"""Browser integration tests of index.html on desktop and mobile.

Uses a disposable Chromium context, with network blocked. No external site
is opened and no student data is entered.
"""
import os
from pathlib import Path
import unittest

from playwright.sync_api import sync_playwright, expect

INDEX = (Path(__file__).resolve().parent / "index.html").as_uri()


class BrowserTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.playwright = sync_playwright().start()
        options = {"headless": True}
        if os.environ.get("CHROMIUM_EXECUTABLE"):
            options["executable_path"] = os.environ["CHROMIUM_EXECUTABLE"]
        cls.browser = cls.playwright.chromium.launch(**options)

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.playwright.stop()

    def open_page(self, viewport, mobile=False):
        context = self.browser.new_context(
            viewport=viewport,
            is_mobile=mobile, has_touch=mobile,
            offline=True,
        )
        self.addCleanup(context.close)
        page = context.new_page()
        page.route("**/*", lambda route: route.abort()
                   if route.request.url.startswith(("http://", "https://"))
                   else route.continue_())
        errors, external = [], []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("request", lambda request:
                external.append(request.url)
                if request.url.startswith(("http://", "https://")) else None)
        page.goto(INDEX)
        expect(page.locator("#lesson-heading")).to_have_text("A message about mobile money")
        self.addCleanup(lambda: self.assertEqual(errors, []))
        self.addCleanup(lambda: self.assertEqual(external, []))
        return page

    def test_mobile_full_lesson_offline(self):
        page = self.open_page({"width": 360, "height": 800}, mobile=True)
        self.assertLessEqual(page.locator("body").evaluate("(e) => e.scrollWidth"), 360)
        expected = [1, 2, 0, 1, 2, 0]
        for step, correct in enumerate(expected, start=1):
            choice = page.locator(".choice").nth(correct)
            choice.tap()
            expect(page.locator("#feedback-title")).to_have_text("Good choice!")
            expect(page.locator("#progress-label")).to_have_text(f"{step} of 6 scenarios completed")
            expect(page.locator(".choice:disabled")).to_have_count(3)
            self.assertLessEqual(page.locator("body").evaluate("(e) => e.scrollWidth"), 360)
            page.locator("#continue").tap()
        expect(page.locator("#lesson-heading")).to_have_text("Practice complete!")
        expect(page.locator("#result-summary")).to_contain_text("6 of 6")
        expect(page.locator("#review-list li")).to_have_count(6)
        for storage in ("localStorage", "sessionStorage"):
            count = page.evaluate("""(name) => {
                try { return window[name].length; }
                catch (error) {
                    if (error.name === "SecurityError") return 0;
                    throw error;
                }
            }""", storage)
            self.assertEqual(count, 0)

    def test_keyboard_workflow_and_reset(self):
        page = self.open_page({"width": 1280, "height": 900})
        page.keyboard.press("Tab")
        expect(page.locator(".skip-link")).to_be_focused()
        page.keyboard.press("Enter")
        page.locator(".choice").first.focus()
        page.keyboard.press("Tab")
        expect(page.locator(".choice").nth(1)).to_be_focused()
        page.keyboard.press("Enter")
        expect(page.locator("#feedback")).to_be_focused()
        expect(page.locator("#feedback-title")).to_have_text("Good choice!")
        page.locator("#continue").focus()
        page.keyboard.press("Enter")
        expect(page.locator("#lesson-heading")).to_be_focused()
        expect(page.locator("#lesson-heading")).to_have_text("A school results link")
        page.locator("#restart").focus()
        page.keyboard.press("Enter")
        expect(page.locator("#cancel-reset")).to_be_focused()
        page.keyboard.press("Enter")
        expect(page.locator("#restart")).to_be_focused()
        expect(page.locator("#reset-confirm")).to_be_hidden()
        page.keyboard.press("Enter")
        page.keyboard.press("Tab")
        expect(page.locator("#confirm-reset")).to_be_focused()
        page.keyboard.press("Enter")
        expect(page.locator("#lesson-heading")).to_have_text("A message about mobile money")
        expect(page.locator("#progress-label")).to_have_text("0 of 6 scenarios completed")

    def test_wrong_option_is_explained_not_scored_twice(self):
        page = self.open_page({"width": 1280, "height": 900})
        page.locator(".choice").first.click()
        expect(page.locator("#feedback-title")).to_have_text("Let’s think it through.")
        expect(page.locator("#feedback-text")).to_contain_text("Never share")
        expect(page.locator(".choice.safe")).to_have_count(1)
        expect(page.locator(".choice:disabled")).to_have_count(3)
        expect(page.locator("#progress-label")).to_have_text("1 of 6 scenarios completed")
        for _ in range(5):
            page.locator("#continue").click()
            expect(page.locator(".choice.safe")).to_have_count(0)
            page.locator(".choice").first.click()
        page.locator("#continue").click()
        expect(page.locator("#result-summary")).to_contain_text("2 of 6")
        page.reload()
        expect(page.locator("#progress-label")).to_have_text("0 of 6 scenarios completed")


if __name__ == "__main__":
    unittest.main(verbosity=2)
