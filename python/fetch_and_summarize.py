import json
import sys
from datetime import datetime
from typing import List, Dict, Any

import requests
from bs4 import BeautifulSoup
from urllib.parse import urljoin


def ensure_nltk_resources() -> None:
    import nltk

    resources = [
        ("tokenizers/punkt", "punkt"),
        ("sentiment/vader_lexicon", "vader_lexicon"),
        ("chunkers/maxent_ne_chunker", "maxent_ne_chunker"),
        ("corpora/words", "words"),
        ("taggers/averaged_perceptron_tagger", "averaged_perceptron_tagger"),
    ]

    for path, name in resources:
        try:
            nltk.data.find(path)
        except LookupError:
            nltk.download(name, quiet=True)


def fetch_html(url: str) -> str:
    headers = {
        "User-Agent": "Mozilla/5.0 (Tech-Intelligence-Agent)"
    }
    response = requests.get(url, headers=headers, timeout=15)
    response.raise_for_status()
    return response.text


def extract_articles(html: str, base_url: str) -> List[Dict[str, Any]]:
    soup = BeautifulSoup(html, "html.parser")
    articles = []
    for node in soup.find_all(["article", "div"], limit=20):
        title_tag = node.find(["h1", "h2", "h3"])
        link_tag = node.find("a", href=True)
        paragraph_tags = node.find_all("p")

        if not title_tag or not link_tag or not paragraph_tags:
            continue

        title = title_tag.get_text(strip=True)
        url = urljoin(base_url, link_tag["href"])
        text = " ".join(p.get_text(" ", strip=True) for p in paragraph_tags)

        if len(title) < 20 or len(text) < 280:
            continue

        articles.append(
            {
                "title": title,
                "url": url,
                "text": text,
            }
        )

    if articles:
        return articles

    # fallback to page-level extraction
    paragraphs = soup.find_all("p")
    text = " ".join(p.get_text(" ", strip=True) for p in paragraphs)
    title_tag = soup.find("title")
    if text and title_tag:
        return [
            {
                "title": title_tag.get_text(strip=True),
                "url": base_url,
                "text": text,
            }
        ]

    return []


def summarize(text: str, max_sentences: int = 4) -> str:
    import nltk

    sentences = nltk.sent_tokenize(text)
    if len(sentences) <= max_sentences:
        return " ".join(sentences)

    words = [word.lower() for word in nltk.word_tokenize(text) if word.isalpha()]
    freq = {}
    for word in words:
        freq[word] = freq.get(word, 0) + 1

    sentence_scores = {}
    for sentence in sentences:
        sentence_words = nltk.word_tokenize(sentence.lower())
        score = sum(freq.get(word, 0) for word in sentence_words)
        sentence_scores[sentence] = score

    ranked_sentences = sorted(sentence_scores, key=sentence_scores.get, reverse=True)
    top_sentences = ranked_sentences[:max_sentences]
    top_sentences.sort(key=lambda s: sentences.index(s))
    return " ".join(top_sentences)


def extract_keywords(text: str, limit: int = 8) -> List[str]:
    import nltk

    words = [word.lower() for word in nltk.word_tokenize(text) if word.isalpha()]
    freq = {}
    for word in words:
        freq[word] = freq.get(word, 0) + 1

    sorted_words = sorted(freq.items(), key=lambda item: item[1], reverse=True)
    return [word for word, _ in sorted_words[:limit]]


def detect_entities(text: str) -> List[str]:
    import nltk

    entities = []
    for sent in nltk.sent_tokenize(text):
        tokens = nltk.word_tokenize(sent)
        tagged = nltk.pos_tag(tokens)
        chunks = nltk.ne_chunk(tagged, binary=False)
        for chunk in chunks:
            if hasattr(chunk, "label"):
                entity = " ".join(c[0] for c in chunk.leaves())
                if len(entity) > 2:
                    entities.append(entity)
    return list(dict.fromkeys(entities))[:10]


def analyze_sentiment(text: str) -> str:
    from nltk.sentiment import SentimentIntensityAnalyzer

    sia = SentimentIntensityAnalyzer()
    score = sia.polarity_scores(text)["compound"]
    if score > 0.25:
        return "positive"
    if score < -0.25:
        return "negative"
    return "neutral"


def build_topic(tags: List[str], keywords: List[str]) -> str:
    candidates = tags + keywords[:2]
    if not candidates:
        return "Emerging technology insight"
    return " / ".join(dict.fromkeys(candidates[:3])).title()


def main() -> None:
    raw = sys.stdin.read()
    payload = json.loads(raw)
    ensure_nltk_resources()

    html = fetch_html(payload["url"])
    articles = extract_articles(html, payload["url"])
    limit = payload.get("limit", 5)
    tags = payload.get("tags", [])

    items = []
    for article in articles[:limit]:
        text = article["text"]
        summary = summarize(text)
        keywords = extract_keywords(text)
        entities = detect_entities(text)
        sentiment = analyze_sentiment(text)
        items.append(
            {
                "title": article["title"],
                "topic": build_topic(tags, keywords),
                "summary": summary,
                "url": article["url"],
                "keywords": keywords,
                "entities": entities,
                "sentiment": sentiment,
                "media": None,
                "published_at": datetime.utcnow().isoformat() + "Z",
            }
        )

    print(
        json.dumps(
            {
                "items": items,
                "fetched_at": datetime.utcnow().isoformat() + "Z",
                "source_url": payload["url"],
            }
        )
    )


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(json.dumps({"error": str(exc)}))
        sys.exit(1)
