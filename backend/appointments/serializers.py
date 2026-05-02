from rest_framework import serializers
from .models import Appointment

class AppointmentSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.user.name', read_only=True)
    doctor_name = serializers.CharField(source='doctor.user.name', read_only=True)
    specialization = serializers.CharField(source='doctor.specialization', read_only=True)
    department = serializers.CharField(source='doctor.department', read_only=True)
    patient_id = serializers.IntegerField(source='patient.id', read_only=True)

    class Meta:
        model = Appointment
        fields = [
            'id', 'appointment_date', 'status', 'notes',
            'patient_name', 'doctor_name', 'specialization',
            'department', 'patient_id'
        ]
