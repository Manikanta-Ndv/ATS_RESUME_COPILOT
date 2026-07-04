import uuid
from functools import lru_cache

from qdrant_client import QdrantClient
from qdrant_client.models import Distance, PointStruct, VectorParams

from app.config import get_settings
from app.services.ats_score import get_embedding_model

COLLECTION_NAME = "recruitment_kb"
VECTOR_SIZE = 384  # all-MiniLM-L6-v2 output size


@lru_cache
def get_qdrant_client() -> QdrantClient:
    settings = get_settings()
    # Persistent on-disk storage instead of ":memory:" so chat context
    # survives a backend restart within the same session directory.
    return QdrantClient(path=settings.qdrant_path)


def ensure_collection() -> None:
    client = get_qdrant_client()
    existing = [c.name for c in client.get_collections().collections]
    if COLLECTION_NAME not in existing:
        client.create_collection(
            collection_name=COLLECTION_NAME,
            vectors_config=VectorParams(size=VECTOR_SIZE, distance=Distance.COSINE),
        )


def store_document(text: str, metadata: dict | None = None) -> None:
    if not text.strip():
        return
    ensure_collection()
    embedding = get_embedding_model().encode(text).tolist()
    point = PointStruct(id=str(uuid.uuid4()), vector=embedding, payload={"text": text, **(metadata or {})})
    get_qdrant_client().upsert(collection_name=COLLECTION_NAME, points=[point])


def search_documents(query: str, top_k: int = 3) -> list[str]:
    ensure_collection()
    embedding = get_embedding_model().encode(query).tolist()
    results = get_qdrant_client().query_points(
        collection_name=COLLECTION_NAME, query=embedding, limit=top_k
    ).points
    return [r.payload["text"] for r in results if r.payload]
