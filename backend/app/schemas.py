from pydantic import BaseModel, Field
from typing import Optional

class URLScanRequest(BaseModel):
    url: str = Field(min_length=4, max_length=2048)

class EmailScanRequest(BaseModel):
    subject: str = Field(default="", max_length=300)
    sender: str = Field(default="", max_length=300)
    body: str = Field(min_length=3, max_length=12000)

class LoginScanRequest(BaseModel):
    location: str = Field(default="Unknown", max_length=120)
    known_location: str = Field(default="Unknown", max_length=120)
    device: str = Field(default="Unknown device", max_length=200)
    known_device: str = Field(default="Unknown device", max_length=200)
    failed_attempts: int = Field(default=0, ge=0, le=100)
    impossible_travel: bool = False
