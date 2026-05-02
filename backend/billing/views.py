from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import Bill
from .serializers import BillSerializer
from patients.models import Patient
from appointments.models import Appointment


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_bill(request):
    if request.user.role != 'doctor':
        return Response({'msg': 'Access denied'}, status=403)
    try:
        patient = Patient.objects.get(id=request.data.get('patient_id'))
        appointment = Appointment.objects.get(id=request.data.get('appointment_id'))
        from decimal import Decimal
        bill = Bill.objects.create(
            patient=patient,
            appointment=appointment,
            consultation_fee=Decimal(str(request.data.get('consultation_fee', 0) or 0)),
            medicine_charges=Decimal(str(request.data.get('medicine_charges', 0) or 0)),
            lab_charges=Decimal(str(request.data.get('lab_charges', 0) or 0)),
        )
        return Response({'msg': 'Bill created', 'id': bill.id}, status=201)
    except Exception as e:
        return Response({'msg': str(e)}, status=400)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_doctor_bills(request):
    if request.user.role != 'doctor':
        return Response({'msg': 'Access denied'}, status=403)
    from doctors.models import Doctor
    try:
        doctor = Doctor.objects.get(user=request.user)
        bills = Bill.objects.filter(appointment__doctor=doctor).order_by('-created_at')
        serializer = BillSerializer(bills, many=True)
        return Response(serializer.data)
    except Doctor.DoesNotExist:
        return Response([])


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_patient_bills(request):
    if request.user.role != 'patient':
        return Response({'msg': 'Access denied'}, status=403)
    try:
        patient = Patient.objects.get(user=request.user)
        bills = Bill.objects.filter(patient=patient).order_by('-created_at')
        serializer = BillSerializer(bills, many=True)
        return Response(serializer.data)
    except Patient.DoesNotExist:
        return Response([])


@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def mark_bill_paid(request, pk):
    if request.user.role != 'patient':
        return Response({'msg': 'Access denied'}, status=403)
    try:
        bill = Bill.objects.get(pk=pk)
        bill.status = 'paid'
        bill.save()
        return Response({'msg': 'Bill marked as paid'})
    except Bill.DoesNotExist:
        return Response({'msg': 'Bill not found'}, status=404)
