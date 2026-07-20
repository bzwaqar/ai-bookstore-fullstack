import os
import requests

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                  "AppleWebKit/537.36 (KHTML, like Gecko) "
                  "Chrome/124.0 Safari/537.36"
}

# Session -> connection reuse, isliye requests pehle se fast hongi
session = requests.Session()
session.headers.update(HEADERS)


def get_html(url: str) -> str | None:
    """Safe GET request with try/except returning raw HTML text."""
    try:
        response = session.get(url, timeout=10)

        if response.status_code == 200:
            return response.text
        else:
            if response.status_code == 404:
                print(f"[WARNING] Page not found (404): {url}")
            else:
                print(f"[WARNING] Unexpected status {response.status_code} for {url}")
            return None

    except requests.exceptions.Timeout:
        print(f"[ERROR] Timeout while requesting: {url}")
        return None
    except requests.exceptions.ConnectionError:
        print(f"[ERROR] Connection error while requesting: {url}")
        return None
    except requests.exceptions.RequestException as e:
        print(f"[ERROR] Something went wrong: {e}")
        return None


def download_image(img_url: str, category_name: str, book_title: str, image_dir: str = "images") -> str:
    """Download image to the category folder under image_dir."""
    category_folder = os.path.join(image_dir, category_name.replace("/", "-"))

    if not os.path.exists(category_folder):
        os.makedirs(category_folder)

    safe_title = "".join(c for c in book_title if c.isalnum() or c in (" ", "_", "-")).strip()
    safe_title = safe_title.replace(" ", "_")[:80]

    image_path = os.path.join(category_folder, f"{safe_title}.jpg")

    try:
        img_response = session.get(img_url, timeout=10)
        if img_response.status_code == 200:
            with open(image_path, "wb") as f:
                f.write(img_response.content)
            return image_path
        else:
            return "N/A"
    except requests.exceptions.RequestException as e:
        print(f"[ERROR] Image download error for {book_title}: {e}")
        return "N/A"
