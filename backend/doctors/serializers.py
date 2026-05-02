from rest_framework import serializers
from .models import Doctor

class DoctorProfileSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source='user.name', read_only=True)
    email = serializers.CharField(source='user.email', read_only=True)

    class Meta:
        model = Doctor
        fields = [
            'id', 'name', 'email', 'specialization',
            'department', 'license_number', 'available_days'
        ]
