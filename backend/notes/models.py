from django.db import models
from django.conf import settings
import re


TAG_PATTERNS = {
    "link": re.compile(r"https?://\S+", re.I),
    "todo": re.compile(r"\b(buy|call|fix|check|remind|todo|task|do|send|submit|update|review|follow.?up)\b", re.I),
    "idea": re.compile(r"\b(idea|what if|maybe|consider|could|should|plan|think|concept|try)\b", re.I),
    "money": re.compile(r"(₦|NGN|\bnaira\b|\d+[k]?\s*(naira|NGN))", re.I),
}


def detect_tag(text: str) -> str:
    for tag, pattern in TAG_PATTERNS.items():
        if pattern.search(text):
            return tag
    return "note"


class Note(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notes",
    )
    text = models.TextField()
    tag = models.CharField(max_length=20, default="note")
    pinned = models.BooleanField(default=False)
    wa_message_id = models.CharField(max_length=100, blank=True, unique=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-pinned", "-created_at"]

    def save(self, *args, **kwargs):
        if not self.tag or self.tag == "note":
            self.tag = detect_tag(self.text)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.text[:60]
