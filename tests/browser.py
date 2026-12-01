"""End-to-end acceptance through the static site's normal UI. See README for setup."""
import argparse
import atexit
import os
import subprocess
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

parser = argparse.ArgumentParser()
parser.add_argument("--url", help="Existing deployment URL; omit to start a local server")
parser.add_argument("--chromium", help="Optional existing Chromium binary")
parser.add_argument("--screenshots", type=Path)
args = parser.parse_args()
if not args.url:
    root = Path(__file__).resolve().parents[1]
    server = subprocess.Popen(["node", "server.cjs"], cwd=root, env={**os.environ, "PORT":"0"}, stdout=subprocess.PIPE, text=True)
    atexit.register(server.terminate)
    args.url = server.stdout.readline().strip().split()[-1] + "/"
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=args.chromium, args=["--no-sandbox", "--disable-dev-shm-usage"])
    page = browser.new_page(viewport={"width":1360,"height":900}, reduced_motion="reduce")
    errors, foreign = [], []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("request", lambda r: foreign.append(r.url) if urlparse(r.url).netloc != urlparse(args.url).netloc else None)
    page.set_default_timeout(6000)
    def a(name): return page.get_by_role("link", name=name, exact=True)
    def b(name): return page.get_by_role("button", name=name, exact=True)
    def heading(name): expect(page.get_by_role("heading", name=name, exact=True)).to_be_visible()
    def select_role(name): page.get_by_label("Acting as").select_option(name)
    def screenshot(name):
        if args.screenshots:
            args.screenshots.mkdir(parents=True, exist_ok=True)
            page.evaluate("window.scrollTo(0,0)")
            page.screenshot(path=args.screenshots / (name+".jpg"), type="jpeg", quality=78)
    def submit_demo(measure, business="loom"):
        a("Try a sample inquiry →").click()
        page.get_by_label("Sample business").select_option(business)
        if measure: page.get_by_label("Allow local demo measurement").check()
        b("Continue →").click()
        b("Continue to permission →").click()
        b("Submit demo inquiry").click()
        expect(page.get_by_role("status")).to_contain_text("Permission is required")
        page.get_by_label("I permit this fictional inquiry").check()
        b("Submit demo inquiry").click()
        heading("Inquiry recorded.")
    page.goto(args.url); heading("For the business you’re building.")
    page.keyboard.press("Tab"); expect(a("Skip to content")).to_be_focused()
    page.keyboard.press("Enter"); expect(page.locator("main")).to_be_focused()
    expect(page.locator(".hero img")).to_be_visible(); assert page.locator(".hero img").evaluate("im=>im.complete && im.naturalWidth>0")
    screenshot("banking")
    a("Team workspace").click(); heading("Campaign studio.")
    page.get_by_label("Campaign headline").select_option(label="Give your next chapter room to grow.")
    b("Save draft").click(); b("Request review").click()
    assert b("Publish revision").count()==0
    select_role("Risk"); a("Preview draft").click();heading("Give your next chapter room to grow.")
    assert a("Try a sample inquiry →").count()==0
    a("Return to studio").click(); b("Approve revision").click()
    select_role("Marketing");b("Publish revision").click();expect(page.locator("main")).to_contain_text("Live campaign · revision 2")
    a("Operations").click();select_role("Engineering");b("Simulate outage").click()
    a("Campaign studio").click();a("Newsletter").click();heading("Give your next chapter room to grow.")
    submit_demo(True);expect(page.locator("main")).to_contain_text("Retry needed")
    a("Inspect analytics").click();expect(page.locator(".metric .number")).to_have_text(["121","49","23"])
    screenshot("analytics")
    a("Operations").click();b("Restore adapter").click();b("Replay AH-0001").click();b("Replay AH-0001").click()
    expect(page.locator("main")).to_contain_text("Attempts 2");expect(page.locator("main")).to_contain_text("LEAD-loom / CAM-2")
    screenshot("operations")
    a("Campaign studio").click();a("Partner").click();submit_demo(True);expect(page.locator("main")).to_contain_text("AH-0001")
    a("Inspect analytics").click();expect(page.locator(".metric .number")).to_have_text(["122","50","23"])
    a("Operations").click();a("AH-0001").click();b("Withdraw permission").click();heading("Permission withdrawn.")
    a("Inspect analytics").click();expect(page.locator(".metric .number")).to_have_text(["120","48","22"])
    a("Banking").click();a("Explore financing →").click();submit_demo(False,"kiln")
    a("Inspect analytics").click();expect(page.locator(".metric .number")).to_have_text(["120","48","22"])
    a("Sample account").click();heading("Reserve overview.");expect(page.locator("main")).to_contain_text("$18,450.00")
    page.reload();heading("Reserve overview.");a("Team workspace").click();a("Operations").click()
    expect(page.locator("main")).to_contain_text("AH-0002")
    a("Reset demo").click();b("Reset this demo").click();a("Team workspace").click()
    expect(page.locator("main")).to_contain_text("Working revision 2");a("Operations").click()
    expect(page.locator("main")).to_contain_text("No local deliveries yet.")
    page.set_viewport_size({"width":375,"height":812})
    for url in ["#home","#sample","#studio","#insights","#ops","#campaign","#setup?p=savings"]:
        page.goto(args.url.rstrip("/")+"/"+url)
        assert page.locator("body").evaluate("e=>e.scrollWidth <= innerWidth"), url
        if url=="#home": screenshot("mobile")
    # Complete step one with only native keyboard input at the mobile viewport.
    page.get_by_label("Sample business").focus()
    page.keyboard.press("ArrowDown")
    page.keyboard.press("Tab")
    expect(page.get_by_label("Allow local demo measurement")).to_be_focused()
    page.keyboard.press("Space")
    page.keyboard.press("Tab")
    expect(b("Continue →")).to_be_focused()
    page.keyboard.press("Enter")
    heading("Check the inquiry details.")
    expect(page.locator("main")).to_contain_text("Saltkiln Workshop")
    expect(page.locator("main")).to_contain_text("Allowed")
    assert not errors, errors
    assert not foreign, foreign
    browser.close()
    print("PASS: keyboard skip, desktop and 375px layouts, assets, preview and publication, consent denial, tracked submission, outage/replay, dedupe, withdrawal, unmeasured inquiry, isolated account, reload, reset, no cross-origin requests, no uncaught page errors.")
