from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from django.utils import timezone
from .models import Patient
from .serializers import PatientProfileSerializer
from appointments.models import Appointment
from appointments.serializers import AppointmentSerializer
from doctors.models import Doctor
from doctors.serializers import DoctorProfileSerializer

def is_patient(user):
    return user.role == 'patient'


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_dashboard(request):
    if not is_patient(request.user):
        return Response({'msg': 'Access denied'}, status=403)
    try:
        patient = Patient.objects.get(user=request.user)
        total = Appointment.objects.filter(patient=patient).count()
        pending = Appointment.objects.filter(patient=patient, status='pending').count()
        completed = Appointment.objects.filter(patient=patient, status='completed').count()
        return Response({
            'totalAppointments': total,
            'pendingAppointments': pending,
            'completedAppointments': completed,
        })
    except Patient.DoesNotExist:
        return Response({'totalAppointments': 0, 'pendingAppointments': 0, 'completedAppointments': 0})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_profile(request):
    if not is_patient(request.user):
        return Response({'msg': 'Access denied'}, status=403)
    try:
        patient = Patient.objects.get(user=request.user)
        serializer = PatientProfileSerializer(patient)
        return Response(serializer.data)
    except Patient.DoesNotExist:
        return Response({
            'name': request.user.name, 'email': request.user.email,
            'abha_id': '', 'blood_group': '', 'phone': '',
            'date_of_birth': None, 'address': '', 'emergency_contact': ''
        })


@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def update_profile(request):
    if not is_patient(request.user):
        return Response({'msg': 'Access denied'}, status=403)
    patient, created = Patient.objects.get_or_create(user=request.user)
    patient.abha_id = request.data.get('abha_id', patient.abha_id)
    patient.date_of_birth = request.data.get('date_of_birth') or patient.date_of_birth
    patient.blood_group = request.data.get('blood_group', patient.blood_group)
    patient.phone = request.data.get('phone', patient.phone)
    patient.address = request.data.get('address', patient.address)
    patient.emergency_contact = request.data.get('emergency_contact', patient.emergency_contact)
    patient.save()
    return Response({'msg': 'Profile updated successfully ✅'})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def book_appointment(request):
    if not is_patient(request.user):
        return Response({'msg': 'Access denied'}, status=403)
    try:
        patient = Patient.objects.get(user=request.user)
    except Patient.DoesNotExist:
        return Response({'msg': 'Please complete your profile first'}, status=404)

    doctor_id = request.data.get('doctor_id')
    appointment_date = request.data.get('appointment_date')
    notes = request.data.get('notes', '')

    # Block past dates
    from django.utils.dateparse import parse_datetime
    appt_dt = parse_datetime(appointment_date)
    
    if not appt_dt:
        return Response({'msg': 'Invalid date provided'}, status=400)
        
    if timezone.is_naive(appt_dt):
        appt_dt = timezone.make_aware(appt_dt)
        
    if appt_dt <= timezone.now():
        return Response({'msg': 'Cannot book an appointment in the past'}, status=400)

    try:
        doctor = Doctor.objects.get(id=doctor_id)
    except Doctor.DoesNotExist:
        return Response({'msg': 'Doctor not found'}, status=404)

    # Check available days
    if doctor.available_days:
        day_names = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']
        selected_day = day_names[appt_dt.weekday()]
        if selected_day not in doctor.available_days:
            return Response({
                'msg': f'Dr. {doctor.user.name} is not available on {selected_day}. Available: {", ".join(doctor.available_days)}'
            }, status=400)

    # Check slot conflict
    conflict = Appointment.objects.filter(
        doctor=doctor,
        appointment_date=appt_dt,
    ).exclude(status='cancelled').exists()
    if conflict:
        return Response({'msg': 'This time slot is already booked'}, status=400)

    appt = Appointment.objects.create(
        patient=patient,
        doctor=doctor,
        appointment_date=appt_dt,
        notes=notes,
        status='pending'
    )
    return Response({'msg': 'Appointment booked successfully ✅', 'id': appt.id}, status=201)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_my_appointments(request):
    if not is_patient(request.user):
        return Response({'msg': 'Access denied'}, status=403)
    try:
        patient = Patient.objects.get(user=request.user)
        appts = Appointment.objects.filter(patient=patient).order_by('-appointment_date')
        serializer = AppointmentSerializer(appts, many=True)
        return Response(serializer.data)
    except Patient.DoesNotExist:
        return Response([])


@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def cancel_appointment(request, pk):
    if not is_patient(request.user):
        return Response({'msg': 'Access denied'}, status=403)
    try:
        patient = Patient.objects.get(user=request.user)
        appt = Appointment.objects.get(pk=pk, patient=patient)
        if appt.status == 'completed':
            return Response({'msg': 'Cannot cancel a completed appointment'}, status=400)
        appt.status = 'cancelled'
        appt.save()
        return Response({'msg': 'Appointment cancelled ✅'})
    except Appointment.DoesNotExist:
        return Response({'msg': 'Appointment not found'}, status=404)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_all_doctors(request):
    doctors = Doctor.objects.all()
    serializer = DoctorProfileSerializer(doctors, many=True)
    return Response(serializer.data)
