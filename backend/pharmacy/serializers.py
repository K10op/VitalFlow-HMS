from rest_framework import serializers
from .models import Prescription, PrescriptionMedicine

class MedicineSerializer(serializers.ModelSerializer):
    class Meta:
        model = PrescriptionMedicine
        fields = [
            'id', 'medicine_name', 'dosage',
            'frequency', 'duration', 'instructions'
        ]

class PrescriptionSerializer(serializers.ModelSerializer):
    medicines = MedicineSerializer(many=True, read_only=True)
    patient_name = serializers.CharField(source='patient.user.name', read_only=True)
    doctor_name = serializers.CharField(source='doctor.user.name', read_only=True)
    appointment_date = serializers.DateTimeField(
        source='appointment.appointment_date', read_only=True
    )

    class Meta:
        model = Prescription
        fields = [
            'id', 'notes', 'created_at',
            'patient_name', 'doctor_name',
            'appointment_date', 'medicines'
        ]
