# INFO: This file is the URLs for the accounts app.
# The address book. It maps the API endpoints to the views.py files.

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)
from django.urls import path
from .views import *

urlpatterns = [
    path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('sign-up/', UserSignUpAPIView.as_view(), name='user_sign_up'),
    path('sign-in/', UserSignInAPIView.as_view(), name='user_sign_in'),
    path('sign-out/', UserSignOutAPIView.as_view(), name='user_sign_out'),
    path('user/', UserProfileAPIView.as_view(), name='user_profile'),
]