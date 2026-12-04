from django.contrib.auth.models import User
from rest_framework import status
from rest_framework.test import APITestCase
from django.conf import settings
from rest_framework_simplejwt.tokens import AccessToken


class AccountTests(APITestCase):
    def setUp(self):
        self.register_url = '/api/v1/accounts/register/'
        self.token_url = '/api/v1/accounts/token/'
        self.refresh_url = '/api/v1/accounts/token/refresh/'
        self.logout_url = '/api/v1/accounts/logout/'
        self.whoami_url = '/api/v1/accounts/whoami/'

        self.username = 'testuser'
        self.email = 'testuser@example.com'
        self.password = 'StrongPass123'
        self.user = User.objects.create_user(
            username=self.username,
            email=self.email,
            password=self.password,
        )

    def test_register_creates_user(self):
        payload = {
            'username': 'newuser',
            'email': 'newuser@example.com',
            'password': 'Password123',
            'password2': 'Password123',
        }

        response = self.client.post(self.register_url, payload, format='json')

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(User.objects.filter(username='newuser').exists())
        self.assertEqual(response.data['username'], 'newuser')
        self.assertEqual(response.data['email'], 'newuser@example.com')

    def test_register_password_mismatch_returns_400(self):
        payload = {
            'username': 'baduser',
            'email': 'baduser@example.com',
            'password': 'Password123',
            'password2': 'WrongPassword',
        }

        response = self.client.post(self.register_url, payload, format='json')

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('password', response.data)
        self.assertEqual(response.data['password'][0], 'Passwords do not match!')

    def test_token_obtain_returns_tokens_and_claims(self):
        response = self.client.post(
            self.token_url,
            {'email': self.email, 'password': self.password},
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)
        self.assertIn('refresh_token', response.cookies)

        refresh_cookie = response.cookies['refresh_token']

        self.assertTrue(refresh_cookie['httponly'])
        self.assertEqual(refresh_cookie['samesite'], 'Lax')
        self.assertEqual(bool(refresh_cookie['secure']), settings.REFRESH_COOKIE_SECURE)

        access_token = AccessToken(response.data['access'])
        self.assertEqual(access_token['username'], self.username)
        self.assertFalse(access_token['is_staff'])

    def test_refresh_rejects_missing_cookie(self):

        response = self.client.post(
            self.refresh_url,
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(response.data['detail'], 'Refresh token not found')

    
    def test_whoami_requires_authentication(self):
        response = self.client.get(self.whoami_url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)



    def test_whoami_returns_authenticated_user(self):
        token_response = self.client.post(
            self.token_url,
            {'email': self.email, 'password': self.password},
            format='json',
        )
        access = token_response.data['access']

        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {access}')
        response = self.client.get(self.whoami_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['username'], self.username)
        self.assertEqual(response.data['id'], self.user.id)

    def test_logout_blacklists_refresh_token(self):
        login = self.client.post(self.token_url,{'email':self.email, 'password':self.password},  format='json')
        access = login.data['access']
        old_refresh = login.cookies['refresh_token'].value

        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {access}')
        logout = self.client.post(self.logout_url)

        self.assertEqual(logout.status_code, status.HTTP_200_OK)

        self.client.cookies['refresh_token'] = old_refresh
        refresh = self.client.post(self.refresh_url)
        self.assertEqual(refresh.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertNotIn('not found', refresh.data['detail'].lower())


    def test_logout_without_refresh_cookie_returns_400(self):
        login = self.client.post(self.token_url,{'email':self.email, 'password':self.password},  format='json')
        access = login.data['access']

        del self.client.cookies['refresh_token']  # Remove the refresh token cookie
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {access}')
        logout = self.client.post(self.logout_url)

        self.assertEqual(logout.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(logout.data['detail'], 'Refresh token not found')


    def test_refresh_rotation_blacklists_old_token(self):
        login_response = self.client.post(self.token_url,{'email':self.email, 'password':self.password},  format='json')
        old_token = login_response.cookies['refresh_token'].value

        first_response = self.client.post(self.refresh_url)
        self.assertEqual(first_response.status_code, status.HTTP_200_OK)
        self.assertIn('access', first_response.data)
        new_token = first_response.cookies['refresh_token'].value
        self.assertNotEqual(old_token, new_token)

        self.client.cookies['refresh_token'] = old_token
        second_response = self.client.post(self.refresh_url)
        self.assertEqual(second_response.status_code, status.HTTP_401_UNAUTHORIZED)
