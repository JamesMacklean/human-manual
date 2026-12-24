from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

User = get_user_model()

REGISTER_PAYLOAD = {
    'email': 'newuser@example.com',
    'password': 'Test1234',
    'confirm_password': 'Test1234',
}


class AccountsAPITests(APITestCase):
    def create_user(self, email='user@example.com', password='Test1234'):
        return User.objects.create_user(email=email, password=password)

    def login(self, email='user@example.com', password='Test1234'):
        return self.client.post(
            '/api/auth/login/',
            {'email': email, 'password': password},
            format='json',
        )

    def test_register_returns_tokens(self):
        response = self.client.post('/api/auth/register/', REGISTER_PAYLOAD, format='json')

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['email'], REGISTER_PAYLOAD['email'])
        self.assertIn('access', response.data['tokens'])
        self.assertIn('refresh', response.data['tokens'])
        self.assertTrue(User.objects.filter(email=REGISTER_PAYLOAD['email']).exists())

    def test_login_returns_tokens(self):
        self.create_user()

        response = self.login()

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['email'], 'user@example.com')
        self.assertIn('access', response.data['tokens'])
        self.assertIn('refresh', response.data['tokens'])

    def test_current_user_requires_access_token(self):
        self.create_user()
        login_response = self.login()
        access_token = login_response.data['tokens']['access']

        unauthorized = self.client.get('/api/auth/user/')
        self.assertEqual(unauthorized.status_code, status.HTTP_401_UNAUTHORIZED)

        authorized = self.client.get(
            '/api/auth/user/',
            HTTP_AUTHORIZATION=f'Bearer {access_token}',
        )
        self.assertEqual(authorized.status_code, status.HTTP_200_OK)
        self.assertEqual(authorized.data['email'], 'user@example.com')

    def test_logout_requires_bearer_token(self):
        self.create_user()
        login_response = self.login()
        refresh_token = login_response.data['tokens']['refresh']

        response = self.client.post(
            '/api/auth/logout/',
            {'refresh': refresh_token},
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_logout_blacklists_refresh_token(self):
        self.create_user()
        login_response = self.login()
        access_token = login_response.data['tokens']['access']
        refresh_token = login_response.data['tokens']['refresh']

        response = self.client.post(
            '/api/auth/logout/',
            {'refresh': refresh_token},
            format='json',
            HTTP_AUTHORIZATION=f'Bearer {access_token}',
        )

        self.assertEqual(response.status_code, status.HTTP_205_RESET_CONTENT)
