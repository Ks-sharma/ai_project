
import json
import redis

from core.config import settings


redis_client = redis.Redis.from_url(
    settings.REDIS_URL,
    decode_responses=True
)


def save_challenge(
    challenge_id: str,
    data: dict,
    expiry_seconds: int
):

    redis_client.setex(
        f"otp:{challenge_id}",
        expiry_seconds,
        json.dumps(data)
    )


def get_challenge(challenge_id: str):

    data = redis_client.get(
        f"otp:{challenge_id}"
    )

    if not data:
        return None

    return json.loads(data)


def update_challenge(
    challenge_id: str,
    data: dict,
    expiry_seconds: int
):

    redis_client.setex(
        f"otp:{challenge_id}",
        expiry_seconds,
        json.dumps(data)
    )


def delete_challenge(challenge_id: str):

    redis_client.delete(
        f"otp:{challenge_id}"
    )
