from bs4 import BeautifulSoup

RATING_MAP = {"One": 1, "Two": 2, "Three": 3, "Four": 4, "Five": 5}


def parse_categories(html_content: str, base_url: str) -> list[dict]:
    """Extract all categories from index page HTML."""
    categories = []
    if not html_content:
        return categories

    try:
        soup = BeautifulSoup(html_content, "lxml")
        side_categories = soup.select("div.side_categories ul li ul li a")
        for cat in side_categories:
            cat_name = cat.text.strip()
            cat_link = base_url + cat["href"]
            categories.append({"name": cat_name, "url": cat_link})
    except Exception as e:
        print(f"[ERROR] Categories nikalte waqt masla hua: {e}")

    return categories


def parse_books_from_page(html_content: str, category_name: str, base_url: str) -> tuple[list[dict], str | None]:
    """Parse book items and next page link from category page HTML."""
    books_list = []
    next_href = None

    if not html_content:
        return books_list, next_href

    try:
        soup = BeautifulSoup(html_content, "lxml")
        book_items = soup.select("article.product_pod")

        for item in book_items:
            try:
                book_data = {}

                # ---------- Title ----------
                title_tag = item.select_one("h3 a")
                book_data["Title"] = title_tag["title"].strip() if title_tag else "N/A"

                # ---------- Price ----------
                price_tag = item.select_one("p.price_color")
                book_data["Price"] = price_tag.text.strip().replace("Â", "") if price_tag else "N/A"

                # ---------- Rating ----------
                rating_tag = item.select_one("p.star-rating")
                if rating_tag:
                    classes = rating_tag.get("class", [])
                    if len(classes) > 1 and classes[1] in RATING_MAP:
                         book_data["Rating"] = RATING_MAP[classes[1]]
                    else:
                         book_data["Rating"] = "N/A"
                else:
                    book_data["Rating"] = "N/A"

                # ---------- Availability ----------
                stock_tag = item.select_one("p.instock.availability")
                if stock_tag:
                    stock_text = stock_tag.text.strip()
                    if "In stock" in stock_text:
                        book_data["Availability"] = "In Stock"
                    else:
                        book_data["Availability"] = "Out of Stock"
                else:
                    book_data["Availability"] = "Unknown"

                book_data["Category"] = category_name

                # ---------- Product URL ----------
                if title_tag:
                    relative_link = title_tag["href"]
                    if "catalogue/" in relative_link:
                        book_data["Product_URL"] = base_url + relative_link
                    else:
                        book_data["Product_URL"] = base_url + "catalogue/" + relative_link.replace("../../../", "")
                else:
                    book_data["Product_URL"] = "N/A"

                # ---------- Image ----------
                img_tag = item.select_one("div.image_container img")
                if img_tag:
                    img_relative = img_tag["src"].replace("../", "")
                    book_data["Raw_Image_URL"] = base_url + img_relative
                else:
                    book_data["Raw_Image_URL"] = "N/A"

                books_list.append(book_data)

            except Exception as e:
                print(f"   [ERROR] Book parse karte waqt masla: {e}")
                continue

        # ---------- Next page link ----------
        next_button = soup.select_one("li.next a")
        if next_button:
            next_href = next_button["href"]

    except Exception as e:
        print(f"   [ERROR] Page parse karte waqt masla: {e}")

    return books_list, next_href
