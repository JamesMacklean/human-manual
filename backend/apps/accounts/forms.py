# INFO: This file is the forms for the accounts app.
# Forms are the input validation for the database.
# They are used to validate the data before saving it to the database.
# This file is often called from admin.py.

from django.contrib.auth.forms import UserChangeForm, UserCreationForm, UsernameField

from .models import CustomUser


class OptionalUsernameField(UsernameField):
    def to_python(self, value):
        if value in self.empty_values:
            return None
        return super().to_python(value)


class CustomUserCreationForm(UserCreationForm):
    class Meta(UserCreationForm.Meta):
        model = CustomUser
        fields = ['email', 'username']
        field_classes = {'username': OptionalUsernameField}

    def clean_username(self):
        username = self.cleaned_data.get('username')
        if username == '':
            return None
        return username


class CustomUserChangeForm(UserChangeForm):
    class Meta(UserChangeForm.Meta):
        model = CustomUser
        fields = '__all__'
        field_classes = {'username': OptionalUsernameField}

    def clean_username(self):
        username = self.cleaned_data.get('username')
        if username == '':
            return None
        return username
