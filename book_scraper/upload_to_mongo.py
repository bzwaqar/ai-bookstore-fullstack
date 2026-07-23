import os
import pandas as pd
from pymongo import MongoClient
from dotenv import load_dotenv

# Load .env file from project root
load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")
DB_NAME = os.getenv("DB_NAME")
COLLECTION_NAME = os.getenv("COLLECTION_NAME")

CSV_PATH = os.path.join("output", "books_data.csv")

def main():
    # Connect to MongoDB
    client = MongoClient(MONGO_URI)
    db = client[DB_NAME]
    collection = db[COLLECTION_NAME]

    # Read CSV
    df = pd.read_csv(CSV_PATH)
    records = df.to_dict(orient="records")

    print(f"[INFO] {len(records)} records CSV se mil gaye.")

    categories_col = db["categories"]

    # Upsert har record — Product_URL ko unique key bana ke
    inserted, updated = 0, 0
    for record in records:
        cat_name = record.get("Category")
        if cat_name:
            cat_name_clean = cat_name.strip()
            # Check/create category document in categories collection
            cat_doc = categories_col.find_one({"name": cat_name_clean})
            if not cat_doc:
                categories_col.insert_one({
                    "name": cat_name_clean,
                    "description": f"All books related to {cat_name_clean}"
                })
                cat_doc = categories_col.find_one({"name": cat_name_clean})
            
            # Map ObjectId reference to category field
            record["category"] = cat_doc["_id"]

        result = collection.update_one(
            {"Product_URL": record.get("Product_URL")},
            {"$set": record},
            upsert=True
        )
        if result.upserted_id:
            inserted += 1
        elif result.modified_count:
            updated += 1

    print(f"[SUCCESS] {inserted} naye insert huay, {updated} update huay.")
    client.close()

if __name__ == "__main__":
    main()