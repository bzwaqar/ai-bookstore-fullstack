import os
import http.server
import socketserver

PORT = 8000

# Look for CSV file in standard locations
possible_paths = [
    os.path.join(os.path.dirname(os.path.abspath(__file__)), "output", "books_data.csv"),
    os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "output", "books_data.csv"),
    os.path.join("output", "books_data.csv"),
    os.path.join("book_scraper", "output", "books_data.csv")
]

csv_path = None
for p in possible_paths:
    if os.path.exists(p):
        csv_path = p
        break


class CSVDownloadHandler(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        global csv_path
        # Re-check path in case it was just generated
        if not csv_path or not os.path.exists(csv_path):
            for p in possible_paths:
                if os.path.exists(p):
                    csv_path = p
                    break

        if self.path == "/download":
            if csv_path and os.path.exists(csv_path):
                self.send_response(200)
                self.send_header("Content-Type", "text/csv; charset=utf-8-sig")
                self.send_header("Content-Disposition", 'attachment; filename="books_data.csv"')
                self.send_header("Content-Length", str(os.path.getsize(csv_path)))
                self.end_headers()
                with open(csv_path, "rb") as f:
                    self.wfile.write(f.read())
            else:
                self.send_response(404)
                self.send_header("Content-Type", "text/html")
                self.end_headers()
                self.wfile.write(b"CSV file not found. Please run the scraper first.")
        else:
            # Serve UI
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.end_headers()

            # Premium HTML UI
            file_exists = csv_path is not None and os.path.exists(csv_path)
            file_status_class = "status-ready" if file_exists else "status-missing"
            file_status_text = "Ready to download" if file_exists else "Not generated yet (run main.py first)"
            file_size_text = f"Size: {os.path.getsize(csv_path) / 1024:.2f} KB" if file_exists else ""

            html = f"""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="Download scraped book store data CSV">
    <title>Book Store Scraper - CSV Downloader</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800&display=swap" rel="stylesheet">
    <style>
        :root {{
            --bg-color: #0b0f19;
            --card-bg: rgba(22, 30, 49, 0.7);
            --border-color: rgba(255, 255, 255, 0.08);
            --primary-gradient: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 50%, #d946ef 100%);
            --button-hover-gradient: linear-gradient(135deg, #2563eb 0%, #7c3aed 50%, #c084fc 100%);
            --text-color: #f3f4f6;
            --text-muted: #9ca3af;
            --success-color: #10b981;
            --error-color: #ef4444;
        }}

        * {{
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }}

        body {{
            font-family: 'Outfit', sans-serif;
            background-color: var(--bg-color);
            color: var(--text-color);
            min-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
            overflow: hidden;
            position: relative;
        }}

        /* Subtle glowing background decorations */
        body::before {{
            content: '';
            position: absolute;
            width: 300px;
            height: 300px;
            background: #3b82f6;
            filter: blur(150px);
            opacity: 0.15;
            top: 20%;
            left: 20%;
            z-index: 0;
        }}

        body::after {{
            content: '';
            position: absolute;
            width: 350px;
            height: 350px;
            background: #d946ef;
            filter: blur(150px);
            opacity: 0.15;
            bottom: 20%;
            right: 20%;
            z-index: 0;
        }}

        .container {{
            position: relative;
            z-index: 1;
            width: 100%;
            max-width: 500px;
            padding: 20px;
        }}

        .card {{
            background: var(--card-bg);
            backdrop-filter: blur(20px);
            border: 1px solid var(--border-color);
            border-radius: 24px;
            padding: 40px 30px;
            text-align: center;
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
            transition: transform 0.3s ease, box-shadow 0.3s ease;
        }}

        .card:hover {{
            transform: translateY(-5px);
            box-shadow: 0 30px 60px rgba(59, 130, 246, 0.15);
        }}

        .logo {{
            font-size: 3.5rem;
            margin-bottom: 20px;
            display: inline-block;
            animation: bounce 2s infinite ease-in-out;
        }}

        @keyframes bounce {{
            0%, 100% {{ transform: translateY(0); }}
            50% {{ transform: translateY(-10px); }}
        }}

        h1 {{
            font-weight: 800;
            font-size: 2rem;
            margin-bottom: 10px;
            background: var(--primary-gradient);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            letter-spacing: -0.5px;
        }}

        .subtitle {{
            color: var(--text-muted);
            font-size: 1rem;
            margin-bottom: 30px;
        }}

        .status-container {{
            background: rgba(255, 255, 255, 0.03);
            border: 1px solid var(--border-color);
            border-radius: 16px;
            padding: 15px;
            margin-bottom: 35px;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 5px;
        }}

        .status-badge {{
            font-weight: 600;
            font-size: 0.9rem;
            padding: 4px 12px;
            border-radius: 20px;
            display: inline-block;
        }}

        .status-ready {{
            background: rgba(16, 185, 129, 0.1);
            color: var(--success-color);
            border: 1px solid rgba(16, 185, 129, 0.2);
        }}

        .status-missing {{
            background: rgba(239, 68, 68, 0.1);
            color: var(--error-color);
            border: 1px solid rgba(239, 68, 68, 0.2);
        }}

        .file-size {{
            color: var(--text-muted);
            font-size: 0.85rem;
        }}

        .btn {{
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            width: 100%;
            padding: 16px 32px;
            font-size: 1.1rem;
            font-weight: 600;
            color: #ffffff;
            background: var(--primary-gradient);
            border: none;
            border-radius: 16px;
            cursor: pointer;
            text-decoration: none;
            transition: all 0.3s ease;
            box-shadow: 0 10px 20px rgba(59, 130, 246, 0.2);
        }}

        .btn:hover {{
            background: var(--button-hover-gradient);
            transform: scale(1.02);
            box-shadow: 0 15px 25px rgba(139, 92, 246, 0.3);
        }}

        .btn:active {{
            transform: scale(0.98);
        }}

        .btn-disabled {{
            background: #1f2937;
            color: #4b5563;
            cursor: not-allowed;
            box-shadow: none;
            pointer-events: none;
            border: 1px solid rgba(255, 255, 255, 0.02);
        }}

        .btn-disabled:hover {{
            background: #1f2937;
            transform: none;
            box-shadow: none;
        }}

        .footer {{
            margin-top: 25px;
            font-size: 0.8rem;
            color: var(--text-muted);
        }}
    </style>
</head>
<body>
    <div class="container">
        <div class="card">
            <div class="logo">📊</div>
            <h1>Book Scraper Output</h1>
            <p class="subtitle">Download the structured CSV book records database</p>

            <div class="status-container">
                <span class="status-badge {file_status_class}">{file_status_text}</span>
                {f'<span class="file-size">{file_size_text}</span>' if file_exists else ''}
            </div>

            <a href="/download" id="download-button" class="btn {'btn-disabled' if not file_exists else ''}">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                Download CSV Database
            </a>

            <div class="footer">
                Book Store Scraper Web Utility
            </div>
        </div>
    </div>
</body>
</html>"""
            self.wfile.write(html.encode("utf-8"))


if __name__ == "__main__":
    handler = CSVDownloadHandler
    server = socketserver.TCPServer(("", PORT), handler)
    print(f"[*] Starting local server at http://localhost:{PORT}")
    print(f"[*] Close this terminal (or press Ctrl+C) to stop serving.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
