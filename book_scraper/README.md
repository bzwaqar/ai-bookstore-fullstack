# 📚 Book Store Web Scraper

This is a Python web scraping module that crawls [books.toscrape.com](https://books.toscrape.com/index.html) recursively, extracts book details category-wise, and saves them in a structured CSV format as well as downloading the covers locally.

## 🎯 Scraped Fields

| Field | Description |
|---|---|
| Category | The genre/category of the book (e.g. Travel, Mystery, Fiction) |
| Title | The name of the book |
| Price | The pricing in GBP (£) |
| Rating | Star ratings from 1 to 5 |
| Availability | Stock status (In Stock / Out of Stock) |
| UPC | Unique product code |
| Image_Path | The local disk path to the downloaded cover image |
| Product_URL | Link back to the book's product page |

## 🛠 Libraries Used

* **requests**: Used to send HTTP queries and fetch HTML code.
* **BeautifulSoup4 (bs4)**: Used to parse the raw HTML structure and extract DOM details.
* **pandas**: Utilized to clean, structure, and save data into CSV format.
* **lxml**: Fast XML/HTML parser helper.

> **Note**: This website serves static HTML pages without dynamic JavaScript rendering. Thus, using lightweight `requests + BeautifulSoup` is significantly faster and less resource-heavy than launching a heavy Selenium automation browser.

## 📂 Structure

```text
book_scraper/
│
├── main.py                # Main scraping script
├── upload_to_mongo.py     # Script to seed scraper data into MongoDB collections
├── requirements.txt       # Required dependencies
├── README.md              # This file
│
├── soup_parser/           # Parsing modules
└── request_handler/       # HTTP fetch managers
```

## ▶️ How to Run

1. **Create Virtual Environment** (optional but recommended):
   ```bash
   python -m venv venv
   venv\Scripts\activate      # Windows
   source venv/bin/activate   # Mac/Linux
   ```

2. **Install Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Run Scraper**:
   ```bash
   python main.py
   ```

4. **Upload Scraped Data to MongoDB**:
   Ensure `.env` contains the correct database URI, and run:
   ```bash
   python upload_to_mongo.py
   ```

## 💡 Scraping Logic

1. Extracts category page links from the sidebar index.
2. Loops through categories and handles pagination (looks for the "Next" buttons recursively).
3. Accesses each book details page to scrape Title, UPC, Price, Rating, Availability, and Description.
4. Downloads book images locally, organizing them into category-specific subfolders.
5. Employs `try/except` blocks around network connections to prevent script crashes on network failure.
