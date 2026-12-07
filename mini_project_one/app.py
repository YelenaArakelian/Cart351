from flask import Flask, render_template, request, jsonify
from flask_pymongo import PyMongo
from dotenv import load_dotenv
import json
import os
import re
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
# Server-side JSON file that defines how each emotion looks in the sky
EMOTIONS_FILE = os.path.join(app.root_path, "data", "emotions.json")

EMOTIONS = [
    "hope", "joy", "nostalgia",
    "sadness", "loneliness", "calm"
]
# this list of common words is used to filter out unimportant words when looking for echoes aka shared words between stars
COMMON_WORDS = [
    "the", "and", "but", "for", "are", "was", "were", "this", "that", "with",
    "have", "has", "had", "not", "you", "your", "its", "him", "her", "she",
    "they", "them", "their", "there", "here", "our", "out", "off", "over",
    "from", "into", "about", "than", "then", "too", "all", "any", "some",
    "what", "when", "where", "who", "how", "why", "can", "will", "would",
    "could", "should", "just", "really", "very", "also", "even", "still",
    "get", "got", "going", "been", "being", "did", "does", "doing", "dont",
    "cant", "ive", "feel", "feeling", "felt", "like", "now", "today",
    "one", "more", "much", "make", "made", "want", "know", "think",
    "thing", "things", "lot", "bit", "yes", "yeah", "see", "because"
]


# Split a thought into its meaningful words
def get_meaningful_words(text):
    words = re.findall(r"[a-z]+", text.lower())
    meaningful = set()

    for word in words:
        if len(word) > 2 and word not in COMMON_WORDS:
            meaningful.add(word)

    return meaningful


# Look for a stranger's star that shares a word with the new star
def find_echo(new_star):
    new_words = get_meaningful_words(new_star["thought"])

    if not new_words:
        return None

    best_match = None

    # $ne = "not equal", so the new star can't echo itself
    for star in stars_collection.find({"id": {"$ne": new_star["id"]}}, {"_id": 0}):
        shared_words = new_words & get_meaningful_words(star["thought"])

        if not shared_words:
            continue

        match = {
            "id": star["id"],
            "word": max(shared_words, key=len),  # the longest shared word
            "created_at": star["created_at"].replace(tzinfo=timezone.utc).isoformat()
        }

        # A stranger who chose a DIFFERENT emotion is the most surprising echo
        if star["emotion"] != new_star["emotion"]:
            return match

        # Otherwise keep the first same-emotion match as a backup
        if best_match is None:
            best_match = match

    return best_match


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


# Send the emotion settings (colours, sky tints, mood lines) to JavaScript
@app.route("/api/emotions")
def get_emotions():
    with open(EMOTIONS_FILE, "r", encoding="utf-8") as file:
        return jsonify(json.load(file))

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

    # Look for a stranger who wrote something similar
    echo = find_echo(new_star)

    return jsonify({
        "message": "Your star has been saved!",
        "star": format_star(new_star),
        "echo": echo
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