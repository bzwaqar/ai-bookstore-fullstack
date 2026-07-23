import os
import sys
import pandas as pd

# Add the directory containing main.py to path so request_handler and soup_parser can be found
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from request_handler.handler import get_html, download_image
from soup_parser.parser import parse_categories, parse_books_from_page

BASE_URL = "https://books.toscrape.com/"
HOME_PAGE = BASE_URL + "index.html"
# Resolve the absolute path to the root 'images' directory
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
IMAGE_DIR = os.path.abspath(os.path.join(BASE_DIR, "..", "images"))
OUTPUT_DIR = "output"
CSV_FILE = os.path.join(OUTPUT_DIR, "books_data.csv")

# Agar image download bhi chahiye to True rakhein.
DOWNLOAD_IMAGES = True


def main():
    print("=" * 60)
    print("BOOK STORE SCRAPER (FAST REFUTURED VERSION) - books.toscrape.com")
    print("=" * 60)

    # Image aur Output directories create karna if they don't exist
    if not os.path.exists(OUTPUT_DIR):
        os.makedirs(OUTPUT_DIR)
    if not os.path.exists(IMAGE_DIR):
        os.makedirs(IMAGE_DIR)

    all_books = []

    print("\n[STEP 1] Categories fetch ki ja rahi hain...")
    homepage_html = get_html(HOME_PAGE)

    if homepage_html is None:
        print("[FATAL] Homepage load nahi ho saki. Script rok raha hoon.")
        return

    categories = parse_categories(homepage_html, BASE_URL)

    if len(categories) == 0:
        print("[FATAL] Koi category nahi mili. Internet connection check karein.")
        return

    print(f"[INFO] Total {len(categories)} categories mili.\n")

    for index, category in enumerate(categories, start=1):
        cat_name = category["name"]
        cat_url = category["url"]

        print(f"[{index}/{len(categories)}] Category: {cat_name}")

        try:
            books_in_category = []
            current_url = cat_url
            page_number = 1

            while True:
                print(f"   -> Page {page_number} scrape ho rahi hai...")
                page_html = get_html(current_url)

                if page_html is None:
                    print(f"   [WARNING] Page {page_number} load nahi hui, category pagination end.")
                    break

                page_books, next_href = parse_books_from_page(page_html, cat_name, BASE_URL)

                if len(page_books) == 0:
                    print("   [INFO] Is page par koi book nahi mili.")
                    break

                # Category images download logic and mapping
                for book in page_books:
                    raw_img_url = book.pop("Raw_Image_URL", "N/A")
                    if DOWNLOAD_IMAGES and raw_img_url != "N/A":
                        local_path = download_image(raw_img_url, cat_name, book["Title"], IMAGE_DIR)
                        if local_path and local_path != "N/A":
                            # Get relative path starting with 'images' to prevent absolute path leak
                            root_dir = os.path.abspath(os.path.join(IMAGE_DIR, ".."))
                            rel_path = os.path.relpath(local_path, start=root_dir)
                            # Convert backslashes to forward slashes and build the localhost URL
                            url_friendly = rel_path.replace("\\", "/")
                            book["Image_Path"] = f"http://localhost:8000/{url_friendly}"
                        else:
                            book["Image_Path"] = "N/A"
                    else:
                        book["Image_Path"] = raw_img_url
                    books_in_category.append(book)

                # Pagination next page check
                if next_href:
                    current_base = current_url.rsplit("/", 1)[0]
                    current_url = current_base + "/" + next_href
                    page_number += 1
                else:
                    break

            if len(books_in_category) > 0:
                all_books.extend(books_in_category)
                print(f"   [DONE] {len(books_in_category)} books mili '{cat_name}' me.\n")
            else:
                print(f"   [INFO] '{cat_name}' me koi book nahi mili.\n")

        except Exception as e:
            print(f"   [ERROR] Category '{cat_name}' scrape karte waqt masla: {e}\n")
            continue

    if len(all_books) > 0:
        df = pd.DataFrame(all_books)
        column_order = ["Category", "Title", "Price", "Rating",
                         "Availability", "Image_Path", "Product_URL"]
        df = df[column_order]
        df.to_csv(CSV_FILE, index=False, encoding="utf-8-sig")

        print("=" * 60)
        print(f"[SUCCESS] Total {len(all_books)} books scrape ho gayi.")
        print(f"[SUCCESS] Data save ho gaya: {CSV_FILE}")
        print(f"[SUCCESS] Images save hui: {IMAGE_DIR}/ folder me (category-wise)")
        print("=" * 60)
    else:
        print("[FAILED] Koi bhi data scrape nahi ho saka.")


if __name__ == "__main__":
    main()
