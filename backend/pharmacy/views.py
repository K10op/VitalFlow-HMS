from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import Prescription, PrescriptionMedicine
from .serializers import PrescriptionSerializer
from doctors.models import Doctor
from patients.models import Patient
from appointments.models import Appointment


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_prescription(request):
    if request.user.role != 'doctor':
        return Response({'msg': 'Access denied'}, status=403)
    try:
        doctor = Doctor.objects.get(user=request.user)
        patient = Patient.objects.get(id=request.data.get('patient_id'))
        appointment = Appointment.objects.get(id=request.data.get('appointment_id'))

        presc = Prescription.objects.create(
            appointment=appointment,
            patient=patient,
            doctor=doctor,
            notes=request.data.get('notes', '')
        )

        for med in request.data.get('medicines', []):
            PrescriptionMedicine.objects.create(
                prescription=presc,
                medicine_name=med.get('medicine_name', ''),
                dosage=med.get('dosage', ''),
                frequency=med.get('frequency', ''),
                duration=med.get('duration', ''),
                instructions=med.get('instructions', '')
            )

        return Response({'msg': 'Prescription created ✅', 'id': presc.id}, status=201)
    except Exception as e:
        return Response({'msg': str(e)}, status=400)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_doctor_prescriptions(request):
    if request.user.role != 'doctor':
        return Response({'msg': 'Access denied'}, status=403)
    try:
        doctor = Doctor.objects.get(user=request.user)
        prescriptions = Prescription.objects.filter(doctor=doctor).order_by('-created_at')
        serializer = PrescriptionSerializer(prescriptions, many=True)
        return Response(serializer.data)
    except Doctor.DoesNotExist:
        return Response([])


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_patient_prescriptions(request):
    if request.user.role != 'patient':
        return Response({'msg': 'Access denied'}, status=403)
    try:
        patient = Patient.objects.get(user=request.user)
        prescriptions = Prescription.objects.filter(patient=patient).order_by('-created_at')
        serializer = PrescriptionSerializer(prescriptions, many=True)
        return Response(serializer.data)
    except Patient.DoesNotExist:
        return Response([])
