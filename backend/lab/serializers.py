from rest_framework import serializers
from .models import LabReport

class LabReportSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.user.name', read_only=True)
    doctor_name = serializers.CharField(source='doctor.user.name', read_only=True)

    class Meta:
        model = LabReport
        fields = [
            'id', 'report_name', 'report_type', 'result', 'report_file',
            'notes', 'status', 'created_at',
            'preferred_schedule', 'confirmed_schedule',
            'patient_name', 'doctor_name'
        ]
