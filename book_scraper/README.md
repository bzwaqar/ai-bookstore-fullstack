# 📚 Book Store Web Scraper

Web scraping project jo [books.toscrape.com](https://books.toscrape.com/index.html) se **saara book data** category-wise scrape karta hai aur usko structured CSV file + local images me save karta hai.

## 🎯 Kya kya scrape hota hai

| Field | Description |
|---|---|
| Category | Book kis category me hai (Travel, Mystery, Fiction, etc.) |
| Title | Book ka naam |
| Price | Book ki price (£) |
| Rating | 1 se 5 stars |
| Availability | In Stock / Out of Stock |
| UPC | Unique product code |
| Image_Path | Local saved image ka path |
| Product_URL | Book ke original page ka link |

## 🛠 Libraries Used

- **requests** → HTTP requests bhejne ke liye (webpage ka HTML fetch karna)
- **BeautifulSoup4 (bs4)** → HTML parse karke data nikalne ke liye
- **pandas** → Data ko clean CSV format me save karne ke liye
- **lxml** → Fast HTML parser (bs4 ke sath use hota hai)

> **Note:** Ye website static HTML serve karti hai (JavaScript rendering nahi hoti — jo data browser me dikhta hai, wahi seedha `requests` ke response me bhi mil jata hai). Isliye Selenium ki zaroorat nahi padi — `requests + BeautifulSoup` he sabse fast aur lightweight combo hai is tarah ki sites ke liye.

## 📂 Project Structure

```
book_scraper/
│
├── scraper.py            # Main scraping script
├── requirements.txt       # Sari required libraries
├── README.md               # Ye file
│
├── images/                 # Category-wise downloaded book images
│   ├── Travel/
│   ├── Mystery/
│   └── ...
│
└── output/
    └── books_data.csv       # Final scraped data
```

## ▶️ Kaise chalayein

1. Virtual environment banayein (optional but recommended):
```bash
python -m venv venv
venv\Scripts\activate      # Windows
source venv/bin/activate   # Mac/Linux
```

2. Libraries install karein:
```bash
pip install -r requirements.txt
```

3. Scraper chalayein:
```bash
python scraper.py
```

## 💡 Approach / Logic (Supervisor ko explain karne ke liye)

1. **Homepage se categories nikalta hoon** (sidebar se) — `for loop` se har category visit karta hoon.
2. Har category ke andar **pagination handle** hoti hai (`while True` loop, jab tak "next" button mile).
3. Har book ke product page par jakar detail nikalta hoon — **title, price, rating, stock, UPC, image**.
4. Rating "One/Two/Three/Four/Five" (text) ko dictionary mapping se number me convert karta hoon.
5. Har image ko uski category ke folder me download karke save karta hoon.
6. **try/except** har network request pe lagaya hai — taake agar koi page fail ho ya internet issue ho to poora script crash na ho, sirf woh ek item skip ho.
7. Sara data ek list of dictionaries me collect hota hai, phir **pandas DataFrame** bana kar CSV me save karta hoon.

## ⚠️ Selenium kyun nahi use ki

Selenium tab zaroori hoti hai jab website JavaScript se dynamically content load kare (React/Angular apps, infinite scroll, login-required pages) ya browser interaction (click, scroll, form fill) ki zarurat ho. Ye site simple static HTML serve karti hai, isliye `requests` se direct HTML mil jata hai — Selenium lagana yahan unnecessary overhead hota (slow, zyada resource consumption).
