from django.contrib.auth.forms import UserChangeForm, UserCreationForm, UsernameField

from .models import CustomUser


class CustomUserCreationForm(UserCreationForm):
    class Meta:
        model = CustomUser
        fields = ['email', 'password1', 'password2']
        field_classes = {}


class CustomUserChangeForm(UserChangeForm):
    class Meta:
        model = CustomUser
        fields = '__all__'
        field_classes = {'username': UsernameField}

    def clean_username(self):
        username = self.cleaned_data.get('username')
        if username == '':
            return None
        return username
