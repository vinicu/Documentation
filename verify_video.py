from playwright.sync_api import sync_playwright

def run(playwright):
    browser = playwright.chromium.launch()
    page = browser.new_page()

    # URL encoded space
    url = "http://localhost:3000/docs/university/Maintenance/Import%20Data/employees"
    print(f"Navigating to {url}")

    try:
        page.goto(url)
        # Wait for hydration/content
        page.wait_for_load_state("networkidle")

        # Verify video element exists
        video = page.locator("video")
        count = video.count()
        print(f"Found {count} video elements")

        if count > 0:
            src = video.first.get_attribute("src")
            print(f"Video src: {src}")
            if "import-employee.mp4" in src:
                print("SUCCESS: Video source is correct.")
            else:
                print("FAILURE: Video source mismatch.")
        else:
            print("FAILURE: No video element found.")
            # Dump page content for debugging
            # print(page.content())

        page.screenshot(path="verification.png", full_page=True)
        print("Screenshot saved to verification.png")

    except Exception as e:
        print(f"Error: {e}")

    browser.close()

with sync_playwright() as playwright:
    run(playwright)
