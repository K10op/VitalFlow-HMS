from rest_framework import serializers
from .models import Patient

class PatientProfileSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source='user.name', read_only=True)
    email = serializers.CharField(source='user.email', read_only=True)

    class Meta:
        model = Patient
        fields = [
            'id', 'name', 'email', 'abha_id',
            'date_of_birth', 'blood_group',
            'phone', 'address', 'emergency_contact'
        ]
