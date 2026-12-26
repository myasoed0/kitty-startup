import requests
from flask import Flask

app = Flask(__name__)


@app.get("/health")
def health():
    return {"status": "ok"}, 200


@app.get("/cat_get")
def get_cat():
    """Return the URL of a random cat image from TheCatAPI."""
    try:
        response = requests.get(
            "https://api.thecatapi.com/v1/images/search",
            timeout=(3, 10),
        )
        response.raise_for_status()
        cat_json = response.json()

        if not isinstance(cat_json, list) or not cat_json:
            app.logger.error("TheCatAPI returned an empty or invalid response")
            return "TheCatAPI returned no images", 502

        cat_url = cat_json[0].get("url")
        if not isinstance(cat_url, str) or not cat_url:
            app.logger.error("TheCatAPI response does not contain an image URL")
            return "TheCatAPI response does not contain an image URL", 502

        return cat_url, 200, {"Content-Type": "text/plain; charset=utf-8"}
    except (requests.RequestException, ValueError, TypeError):
        app.logger.exception("Failed to retrieve a cat image from TheCatAPI")
        return "Failed to retrieve a cat image", 502
