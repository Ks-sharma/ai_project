import redis

from core.config import settings

redis_client = redis.Redis.from_url(settings.REDIS_URL, decode_responses=True)

_CONSUME_CHALLENGE = """
local key = KEYS[1]
if redis.call('EXISTS', key) == 0 then
    return {0}
end
local attempts = tonumber(redis.call('HGET', key, 'attempts') or '0')
local max_attempts = tonumber(ARGV[2])
if attempts >= max_attempts then
    redis.call('DEL', key)
    return {2}
end
local stored_hash = redis.call('HGET', key, 'otp_hash')
if stored_hash == ARGV[1] then
    local access_token = redis.call('HGET', key, 'access_token') or ''
    local refresh_token = redis.call('HGET', key, 'refresh_token') or ''
    local token_type = redis.call('HGET', key, 'token_type') or 'bearer'
    local expires_in = redis.call('HGET', key, 'expires_in') or '0'
    local user_id = redis.call('HGET', key, 'user_id') or ''
    local email = redis.call('HGET', key, 'email') or ''
    local full_name = redis.call('HGET', key, 'full_name') or ''
    redis.call('DEL', key)
    return {1, access_token, refresh_token, token_type, expires_in, user_id, email, full_name}
end
attempts = redis.call('HINCRBY', key, 'attempts', 1)
if attempts >= max_attempts then
    redis.call('DEL', key)
    return {2}
end
return {3, attempts}
"""

_ALLOW_SEND = """
local count = redis.call('INCR', KEYS[1])
if count == 1 then
    redis.call('EXPIRE', KEYS[1], ARGV[2])
end
local ttl = redis.call('TTL', KEYS[1])
if count > tonumber(ARGV[1]) then
    return {0, count, ttl}
end
return {1, count, ttl}
"""

def save_challenge(challenge_id: str, data: dict, expiry_seconds: int) -> None:
    key = f"otp:{challenge_id}"
    redis_client.hset(key, mapping={name: str(value) for name, value in data.items()})
    redis_client.expire(key, expiry_seconds)

def delete_challenge(challenge_id: str) -> None:
    redis_client.delete(f"otp:{challenge_id}")

def consume_challenge(challenge_id: str, candidate_hash: str, max_attempts: int) -> list:
    return redis_client.eval(
        _CONSUME_CHALLENGE,
        1,
        f"otp:{challenge_id}",
        candidate_hash,
        max_attempts,
    )

def allow_otp_send(email_key: str, limit: int, window_seconds: int) -> tuple[bool, int]:
    """Atomically limit OTP sends per normalized email within a time window."""
    allowed, _count, ttl = redis_client.eval(
        _ALLOW_SEND,
        1,
        f"otp-send:{email_key}",
        limit,
        window_seconds,
    )
    return bool(int(allowed)), max(int(ttl), 0)
