from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class CitizenNotificationSettings(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    email: bool = True
    sms: bool = True
    in_app: bool = Field(default=True, alias="inApp")


class CitizenAccessibilitySettings(BaseModel):
    model_config = ConfigDict(extra="forbid")

    fontSize: Literal["small", "medium", "large"] = "medium"
    reducedMotion: bool = False
    highContrast: bool = False


class CitizenAppearanceSettings(BaseModel):
    model_config = ConfigDict(extra="forbid")

    theme: Literal["light", "dark"] = "light"


class CitizenSettings(BaseModel):
    model_config = ConfigDict(extra="forbid")

    language: Literal["en", "hi", "te"] = "en"
    notifications: CitizenNotificationSettings = Field(
        default_factory=CitizenNotificationSettings
    )
    accessibility: CitizenAccessibilitySettings = Field(
        default_factory=CitizenAccessibilitySettings
    )
    appearance: CitizenAppearanceSettings = Field(
        default_factory=CitizenAppearanceSettings
    )
