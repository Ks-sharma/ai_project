
import secrets
import hashlib
import hmac


def generate_otp() -> str:
    return f"{secrets.randbelow(1000000):06d}"


def hash_otp(otp: str, challenge_id: str) -> str:

    value = f"{challenge_id}:{otp}"

    return hashlib.sha256(
        value.encode()
    ).hexdigest()


def verify_otp(
    entered_otp: str,
    stored_hash: str,
    challenge_id: str
) -> bool:

    entered_hash = hash_otp(
        entered_otp,
        challenge_id
    )

    return hmac.compare_digest(
        entered_hash,
        stored_hash
    )
