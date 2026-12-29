# INFO: This file is the app configuration for the accounts app.
# It tells Django how to load the app.
# It also loads the signals.py file.

from django.apps import AppConfig


class AccountsConfig(AppConfig):
    name = 'apps.accounts'

    def ready(self):
        from . import signals  # noqa: F401
