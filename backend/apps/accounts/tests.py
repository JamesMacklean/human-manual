# INFO: This file is the tests for the accounts app.
# Tests are the unit tests for the API.
# They are used to test the API endpoints.
# This file is often called from running python manage.py test accounts.

from typing import Any

from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

User = get_user_model()

SIGN_UP_PAYLOAD = {
    'email': 'newuser@example.com',
    'first_name': 'James',
    'last_name': 'Macklean',
    'password': 'Test1234',
    'confirm_password': 'Test1234',
}


class AccountsAPITests(APITestCase):
    client: Any

    def create_user(self, email='user@example.com', password='Test1234', **extra_fields):
        extra_fields.setdefault('first_name', 'Test')
        extra_fields.setdefault('last_name', 'User')
        return User.objects.create_user(email=email, password=password, **extra_fields)

    def sign_in(self, email='user@example.com', password='Test1234'):
        return self.client.post(
            '/api/auth/sign-in/',
            {'email': email, 'password': password},
            format='json',
        )

    def test_sign_up_returns_tokens(self):
        response = self.client.post('/api/auth/sign-up/', SIGN_UP_PAYLOAD, format='json')

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['email'], SIGN_UP_PAYLOAD['email'])
        self.assertEqual(response.data['first_name'], SIGN_UP_PAYLOAD['first_name'])
        self.assertEqual(response.data['last_name'], SIGN_UP_PAYLOAD['last_name'])
        self.assertIn('access', response.data['tokens'])
        self.assertIn('refresh', response.data['tokens'])
        self.assertTrue(User.objects.filter(email=SIGN_UP_PAYLOAD['email']).exists())

    def test_sign_in_returns_tokens(self):
        self.create_user()

        response = self.sign_in()

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['email'], 'user@example.com')
        self.assertIn('access', response.data['tokens'])
        self.assertIn('refresh', response.data['tokens'])

    def test_current_user_requires_access_token(self):
        self.create_user()
        sign_in_response = self.sign_in()
        access_token = sign_in_response.data['tokens']['access']

        unauthorized = self.client.get('/api/auth/user/')
        self.assertEqual(unauthorized.status_code, status.HTTP_401_UNAUTHORIZED)

        authorized = self.client.get(
            '/api/auth/user/',
            HTTP_AUTHORIZATION=f'Bearer {access_token}',
        )
        self.assertEqual(authorized.status_code, status.HTTP_200_OK)
        self.assertEqual(authorized.data['email'], 'user@example.com')
        self.assertEqual(authorized.data['username'], '')
        self.assertEqual(authorized.data['first_name'], 'Test')
        self.assertEqual(authorized.data['last_name'], 'User')
        self.assertEqual(authorized.data['bio'], '')
        self.assertIsNone(authorized.data['birthday'])
        self.assertEqual(authorized.data['country'], '')

    def test_sign_out_requires_bearer_token(self):
        self.create_user()
        sign_in_response = self.sign_in()
        refresh_token = sign_in_response.data['tokens']['refresh']

        response = self.client.post(
            '/api/auth/sign-out/',
            {'refresh': refresh_token},
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_sign_out_blacklists_refresh_token(self):
        self.create_user()
        sign_in_response = self.sign_in()
        access_token = sign_in_response.data['tokens']['access']
        refresh_token = sign_in_response.data['tokens']['refresh']

        response = self.client.post(
            '/api/auth/sign-out/',
            {'refresh': refresh_token},
            format='json',
            HTTP_AUTHORIZATION=f'Bearer {access_token}',
        )

        self.assertEqual(response.status_code, status.HTTP_205_RESET_CONTENT)

    def authenticate(self, email='user@example.com', password='Test1234'):
        sign_in_response = self.sign_in(email=email, password=password)
        self.client.credentials(
            HTTP_AUTHORIZATION=f'Bearer {sign_in_response.data["tokens"]["access"]}'
        )
        return sign_in_response

    def test_sign_up_creates_profile(self):
        self.client.post('/api/auth/sign-up/', SIGN_UP_PAYLOAD, format='json')
        user = User.objects.get(email=SIGN_UP_PAYLOAD['email'])
        self.assertTrue(hasattr(user, 'profile'))

    def test_update_account_fields(self):
        self.create_user()
        self.authenticate()

        response = self.client.patch(
            '/api/auth/user/',
            {
                'username': 'james_1',
                'first_name': 'James',
                'last_name': 'Macklean',
                'bio': 'Working on becoming more intentional.',
                'birthday': '1994-05-12',
                'country': 'ph',
            },
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['username'], 'james_1')
        self.assertEqual(response.data['first_name'], 'James')
        self.assertEqual(response.data['last_name'], 'Macklean')
        self.assertEqual(response.data['bio'], 'Working on becoming more intentional.')
        self.assertEqual(response.data['birthday'], '1994-05-12')
        self.assertEqual(response.data['country'], 'PH')

        user = User.objects.get(email='user@example.com')
        self.assertEqual(user.username, 'james_1')
        self.assertEqual(user.profile.country, 'PH')

    def test_username_must_be_unique(self):
        self.create_user(email='taken@example.com')
        taken = User.objects.get(email='taken@example.com')
        taken.username = 'taken_name'
        taken.save()
        self.create_user()
        self.authenticate()

        response = self.client.patch(
            '/api/auth/user/',
            {'username': 'taken_name'},
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_rejects_future_birthday(self):
        self.create_user()
        self.authenticate()

        response = self.client.patch(
            '/api/auth/user/',
            {'birthday': '2999-01-01'},
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_rejects_invalid_country(self):
        self.create_user()
        self.authenticate()

        response = self.client.patch(
            '/api/auth/user/',
            {'country': 'XX'},
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_account_update_requires_authentication(self):
        response = self.client.patch(
            '/api/auth/user/',
            {'bio': 'Nope'},
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_user_cannot_update_another_account_through_current_user_endpoint(self):
        owner = self.create_user(email='owner@example.com')
        self.create_user(email='other@example.com')
        self.authenticate(email='other@example.com')

        response = self.client.patch(
            '/api/auth/user/',
            {'bio': 'Changed by someone else'},
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        owner.refresh_from_db()
        self.assertEqual(owner.profile.bio, '')
        other = User.objects.get(email='other@example.com')
        self.assertEqual(other.profile.bio, 'Changed by someone else')

    def test_sign_up_requires_first_and_last_name(self):
        payload = {
            'email': 'nameless@example.com',
            'password': 'Test1234',
            'confirm_password': 'Test1234',
        }

        response = self.client.post('/api/auth/sign-up/', payload, format='json')

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(User.objects.filter(email='nameless@example.com').exists())

    def test_account_rejects_blank_first_name(self):
        self.create_user()
        self.authenticate()

        response = self.client.patch(
            '/api/auth/user/',
            {'first_name': '   '},
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
