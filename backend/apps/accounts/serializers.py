# INFO: This file is the serializers for the accounts app.
# Serializers are the translators/bouncers between the database and the API.
# Incoming JSON from React is converted to Python objects, 
# Outgoing Python objects are converted to JSON for React.
# This file is often called from views.py.

from django.contrib.auth import authenticate
from django.utils import timezone
from rest_framework import serializers

from .countries import ISO_3166_1_ALPHA_2, normalize_country_code
from .models import CustomUser, Profile


class CustomUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomUser
        fields = ['id', 'email', 'username', 'first_name', 'last_name', 'password']
        extra_kwargs = {
            'password': {'write_only': True},
            'username': {'required': False, 'allow_blank': True, 'allow_null': True},
        }

    def create(self, validated_data):
        user = CustomUser.objects.create_user(**validated_data)
        return user


class UserRegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    confirm_password = serializers.CharField(write_only=True)

    class Meta:
        model = CustomUser
        fields = ['id', 'email', 'first_name', 'last_name', 'password', 'confirm_password']
        extra_kwargs = {
            'password': {'write_only': True},
            'confirm_password': {'write_only': True},
            'first_name': {'required': True, 'allow_blank': False},
            'last_name': {'required': True, 'allow_blank': False},
        }

    def validate_first_name(self, value):
        first_name = value.strip()
        if not first_name:
            raise serializers.ValidationError('First name is required.')
        return first_name

    def validate_last_name(self, value):
        last_name = value.strip()
        if not last_name:
            raise serializers.ValidationError('Last name is required.')
        return last_name

    def validate(self, attrs):
        if attrs['password'] != attrs['confirm_password']:
            raise serializers.ValidationError('Passwords do not match!')

        password = attrs.get('password', '')
        if len(password) < 8:
            raise serializers.ValidationError('Password must be at least 8 characters long!')
        if not any(char.isdigit() for char in password):
            raise serializers.ValidationError('Password must contain at least one digit!')
        if not any(char.isalpha() for char in password):
            raise serializers.ValidationError('Password must contain at least one letter!')
        if not any(char.isupper() for char in password):
            raise serializers.ValidationError('Password must contain at least one uppercase letter!')
        if not any(char.islower() for char in password):
            raise serializers.ValidationError('Password must contain at least one lowercase letter!')
        return attrs

    def create(self, validated_data):
        password = validated_data.pop('password')
        validated_data.pop('confirm_password')
        user = CustomUser.objects.create_user(password=password, **validated_data)

        return user


class UserLoginSerializer(serializers.Serializer):
    email = serializers.EmailField(required=True)
    password = serializers.CharField(write_only=True, required=True)

    def validate(self, attrs):
        user = authenticate(**attrs)
        if user and user.is_active:
            return user
        raise serializers.ValidationError('Invalid credentials!')


class AccountSerializer(serializers.ModelSerializer):
    bio = serializers.CharField(required=False, allow_blank=True, max_length=500)
    birthday = serializers.DateField(required=False, allow_null=True)
    country = serializers.CharField(required=False, allow_blank=True, max_length=2)

    class Meta:
        model = CustomUser
        fields = [
            'id',
            'email',
            'username',
            'first_name',
            'last_name',
            'bio',
            'birthday',
            'country',
        ]
        read_only_fields = ['id', 'email']
        extra_kwargs = {
            'username': {'required': False, 'allow_blank': True, 'allow_null': True},
            'first_name': {'required': False, 'allow_blank': False},
            'last_name': {'required': False, 'allow_blank': False},
        }

    def to_internal_value(self, data):
        mutable = data.copy() if hasattr(data, 'copy') else dict(data)
        if mutable.get('birthday') == '':
            mutable['birthday'] = None
        if mutable.get('username') == '':
            mutable['username'] = None
        return super().to_internal_value(mutable)

    def to_representation(self, instance):
        profile, _created = Profile.objects.get_or_create(user=instance)
        data = super().to_representation(instance)
        data['username'] = instance.username or ''
        data['bio'] = profile.bio
        data['birthday'] = profile.birthday.isoformat() if profile.birthday else None
        data['country'] = profile.country
        return data

    def validate_username(self, value):
        if value in ('', None):
            return None
        return value

    def validate_first_name(self, value):
        first_name = (value or '').strip()
        if not first_name:
            raise serializers.ValidationError('First name is required.')
        return first_name

    def validate_last_name(self, value):
        last_name = (value or '').strip()
        if not last_name:
            raise serializers.ValidationError('Last name is required.')
        return last_name

    def validate_birthday(self, value):
        if value in ('', None):
            return None
        if value > timezone.localdate():
            raise serializers.ValidationError('Birthday cannot be in the future.')
        return value

    def validate_country(self, value):
        country = normalize_country_code(value)
        if country and country not in ISO_3166_1_ALPHA_2:
            raise serializers.ValidationError('Enter a valid country code.')
        return country

    def update(self, instance, validated_data):
        profile, _created = Profile.objects.get_or_create(user=instance)
        bio = validated_data.pop('bio', serializers.empty)
        birthday = validated_data.pop('birthday', serializers.empty)
        country = validated_data.pop('country', serializers.empty)

        user_fields = []
        if 'username' in validated_data:
            instance.username = validated_data['username']
            user_fields.append('username')
        if 'first_name' in validated_data:
            instance.first_name = validated_data['first_name']
            user_fields.append('first_name')
        if 'last_name' in validated_data:
            instance.last_name = validated_data['last_name']
            user_fields.append('last_name')
        if user_fields:
            instance.save(update_fields=user_fields)

        update_fields = []
        if bio is not serializers.empty:
            profile.bio = bio
            update_fields.append('bio')
        if birthday is not serializers.empty:
            profile.birthday = birthday
            update_fields.append('birthday')
        if country is not serializers.empty:
            profile.country = country
            update_fields.append('country')
        if update_fields:
            profile.save(update_fields=update_fields)

        return instance
