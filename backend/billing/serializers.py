from rest_framework import serializers
from .models import Bill

class BillSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.user.name', read_only=True)
    doctor_name = serializers.SerializerMethodField()
    appointment_date = serializers.DateTimeField(
        source='appointment.appointment_date', read_only=True
    )

    class Meta:
        model = Bill
        fields = [
            'id', 'consultation_fee', 'medicine_charges',
            'lab_charges', 'total_amount', 'status', 'created_at',
            'patient_name', 'doctor_name', 'appointment_date'
        ]

    def get_doctor_name(self, obj):
        return obj.appointment.doctor.user.name
