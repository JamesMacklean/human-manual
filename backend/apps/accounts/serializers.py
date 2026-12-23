from rest_framework import serializers
from .models import CustomUser
from django.contrib.auth import authenticate

class CustomUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomUser
        fields = ['id', 'email', 'password']
        extra_kwargs = {'password': {'write_only': True}}

    def create(self, validated_data):
        user = CustomUser.objects.create_user(**validated_data)
        return user

class UserRegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    confirm_password = serializers.CharField(write_only=True)
    
    class Meta:
        model = CustomUser
        fields = ['id', 'email', 'password', 'confirm_password']
        extra_kwargs = {'password': {'write_only': True}, 'confirm_password': {'write_only': True}}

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