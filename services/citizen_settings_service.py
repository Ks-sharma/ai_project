from models.citizen_settings_model import CitizenSettings
from models.principal import CurrentUser
from repositories.citizen_settings_repository import (
    delete_settings_record,
    get_settings_record,
    upsert_settings_record,
)

DEFAULT_CITIZEN_SETTINGS = CitizenSettings()


def get_citizen_settings(user: CurrentUser) -> CitizenSettings:
    record = get_settings_record(user.id)
    if not record or not record.get("settings"):
        return DEFAULT_CITIZEN_SETTINGS
    return CitizenSettings.model_validate(record["settings"])


def save_citizen_settings(
    user: CurrentUser,
    settings: CitizenSettings,
) -> CitizenSettings:
    saved = upsert_settings_record(
        user.id,
        settings.model_dump(mode="json", by_alias=True),
    )
    return CitizenSettings.model_validate(saved)


def reset_citizen_settings(user: CurrentUser) -> CitizenSettings:
    delete_settings_record(user.id)
    return DEFAULT_CITIZEN_SETTINGS
