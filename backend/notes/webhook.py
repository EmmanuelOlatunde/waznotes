import json
import logging
from django.http import HttpResponse, JsonResponse
from django.views import View
from django.conf import settings
from django.contrib.auth import get_user_model
from .models import Note

logger = logging.getLogger(__name__)
User = get_user_model()


class WhatsAppWebhookView(View):
    def get(self, request):
        """Meta webhook verification handshake."""
        mode = request.GET.get("hub.mode")
        token = request.GET.get("hub.verify_token")
        challenge = request.GET.get("hub.challenge")

        if mode == "subscribe" and token == settings.WHATSAPP_VERIFY_TOKEN:
            logger.info("Webhook verified successfully")
            return HttpResponse(challenge, content_type="text/plain")

        logger.warning("Webhook verification failed")
        return HttpResponse("Forbidden", status=403)

    def post(self, request):
        """Receive incoming WhatsApp messages and save as notes."""
        try:
            body = json.loads(request.body)
        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON"}, status=400)

        try:
            entry = body.get("entry", [{}])[0]
            changes = entry.get("changes", [{}])[0]
            value = changes.get("value", {})
            messages = value.get("messages", [])

            for message in messages:
                if message.get("type") != "text":
                    continue

                msg_id = message.get("id")
                text = message.get("text", {}).get("body", "").strip()

                if not text:
                    continue

                if Note.objects.filter(wa_message_id=msg_id).exists():
                    continue

                user = User.objects.first()
                if user:
                    Note.objects.create(
                        user=user,
                        text=text,
                        wa_message_id=msg_id,
                    )
                    logger.info(f"Saved note from WhatsApp: {msg_id}")

        except (KeyError, IndexError, TypeError) as e:
            logger.error(f"Webhook parse error: {e}")

        return JsonResponse({"status": "ok"})
