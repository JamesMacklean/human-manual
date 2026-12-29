# INFO: This file is the signals for the accounts app.
# Signals are the notifications that are sent when the database is updated.
# They are used to create related objects when a user is created.
# Example: When a user is created, a profile is created for them.
# This file is often called from models.py.

from django.db.models.signals import post_save
from django.dispatch import receiver

from .models import CustomUser, Profile


@receiver(post_save, sender=CustomUser)
def create_user_profile(sender, instance, created, **kwargs):
    if created:
        Profile.objects.get_or_create(user=instance)
