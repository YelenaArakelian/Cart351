from flask import Flask, render_template, request, jsonify
from flask_pymongo import PyMongo
from dotenv import load_dotenv
import json
import os
from datetime import datetime, timezone, timedelta
from uuid import uuid4

# Load the MongoDB connection string from the .env file
load_dotenv()

app = Flask(__name__)

# Connect Flask to MongoDB Atlas
app.config["MONGO_URI"] = os.getenv("MONGO_URI")
mongo = PyMongo(app)

# The MongoDB collection that stores every star
stars_collection = mongo.db.stars

# Old JSON file from Mini-Project One (only used to import the old stars)
DATA_FILE = os.path.join(app.root_path, "data", "stars.json")

EMOTIONS = [
    "hope", "joy", "nostalgia",
    "sadness", "loneliness", "calm"
]


# Turn a star from MongoDB into something JavaScript can read
def format_star(star):
    # MongoDB gives back the date as a Python datetime, so we turn it into text
    star["created_at"] = star["created_at"].replace(tzinfo=timezone.utc).isoformat()
    return star


# Homepage
@app.route("/")
def home():
    return render_template("index.html")


# Retrieve saved stars from MongoDB, filtered by what the visitor chose
@app.route("/api/stars", methods=["GET"])
def get_stars():
    query = {}

    # Emotion filter, for example /api/stars?emotion=hope
    emotion = request.args.get("emotion")

    if emotion in EMOTIONS:
        query["emotion"] = emotion

    # Night filter, for example /api/stars?date=2026-12-05&offset=300
    date_text = request.args.get("date")

    if date_text:
        try:
            # offset = how many minutes the visitor's time zone is behind UTC
            offset = int(request.args.get("offset", 0))

            # Midnight of the chosen day in the visitor's time zone
            day_start = datetime.strptime(date_text, "%Y-%m-%d") + timedelta(minutes=offset)
        except ValueError:
            return jsonify({"error": "Invalid date."}), 400

        day_end = day_start + timedelta(days=1)

        # this query finds stars that were created on the chosen day in the visitor's time zone
        query["created_at"] = {"$gte": day_start, "$lt": day_end}

    stars = []

    for star in stars_collection.find(query, {"_id": 0}).sort("created_at", 1):
        stars.append(format_star(star))

    return jsonify(stars)

# Receive and save a new star
@app.route("/api/stars", methods=["POST"])
def add_star():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid submission."}), 400

    thought = data.get("thought")
    emotion = data.get("emotion")

    if not isinstance(thought, str) or not isinstance(emotion, str):
        return jsonify({"error": "Invalid submission."}), 400

    thought = thought.strip()
    emotion = emotion.lower().strip()

    if not thought or len(thought) > 200 or emotion not in EMOTIONS:
        return jsonify({"error": "Invalid thought or emotion."}), 400

    new_star = {
        "id": str(uuid4()),
        "thought": thought,
        "emotion": emotion,
        "created_at": datetime.now(timezone.utc)
    }

    # this inserts the new star into the MongoDB collection
    stars_collection.insert_one(new_star.copy())

    return jsonify({
        "message": "Your star has been saved!",
        "star": format_star(new_star)
    }), 201


# this route imports stars from a JSON file into MongoDB
@app.route("/importJSON")
def import_json():
    with open(DATA_FILE, "r", encoding="utf-8") as file:
        old_stars = json.load(file)

    imported = 0

    for star in old_stars:
        # Skip stars that are already in the database
        if stars_collection.find_one({"id": star["id"]}):
            continue

        star["created_at"] = datetime.fromisoformat(star["created_at"])
        stars_collection.insert_one(star)
        imported += 1

    return jsonify({"imported": imported})


# Temporary route to check the database connection
@app.route("/testDB")
def test_db():
    collections = mongo.db.list_collection_names()
    return jsonify({"connected": True, "collections": collections})


if __name__ == "__main__":
    app.run(debug=True)