from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from django.db.models import Count, Sum
from django.utils import timezone
from datetime import timedelta
from .models import Doctor
from .serializers import DoctorProfileSerializer
from appointments.models import Appointment
from appointments.serializers import AppointmentSerializer
from billing.models import Bill

def is_doctor(user):
    return user.role == 'doctor'


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_dashboard(request):
    if not is_doctor(request.user):
        return Response({'msg': 'Access denied'}, status=403)
    try:
        doctor = Doctor.objects.get(user=request.user)
        today = timezone.now().date()
        today_count = Appointment.objects.filter(
            doctor=doctor,
            appointment_date__date=today
        ).count()
        pending_count = Appointment.objects.filter(
            doctor=doctor, status='pending'
        ).count()
        total_patients = Appointment.objects.filter(
            doctor=doctor
        ).values('patient').distinct().count()
        return Response({
            'todayCount': today_count,
            'pendingCount': pending_count,
            'totalPatients': total_patients,
        })
    except Doctor.DoesNotExist:
        return Response({'todayCount': 0, 'pendingCount': 0, 'totalPatients': 0})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_appointments(request):
    if not is_doctor(request.user):
        return Response({'msg': 'Access denied'}, status=403)
    try:
        doctor = Doctor.objects.get(user=request.user)
        appts = Appointment.objects.filter(doctor=doctor).order_by('appointment_date')
        serializer = AppointmentSerializer(appts, many=True)
        return Response(serializer.data)
    except Doctor.DoesNotExist:
        return Response([])


@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def update_appointment(request, pk):
    if not is_doctor(request.user):
        return Response({'msg': 'Access denied'}, status=403)
    try:
        appt = Appointment.objects.get(pk=pk)
        appt.status = request.data.get('status', appt.status)
        appt.notes = request.data.get('notes', appt.notes)
        appt.save()
        return Response({'msg': 'Appointment updated ✅'})
    except Appointment.DoesNotExist:
        return Response({'msg': 'Not found'}, status=404)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_profile(request):
    if not is_doctor(request.user):
        return Response({'msg': 'Access denied'}, status=403)
    try:
        doctor = Doctor.objects.get(user=request.user)
        serializer = DoctorProfileSerializer(doctor)
        return Response(serializer.data)
    except Doctor.DoesNotExist:
        return Response({
            'name': request.user.name, 'email': request.user.email,
            'specialization': '', 'department': '',
            'license_number': '', 'available_days': []
        })


@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def update_profile(request):
    if not is_doctor(request.user):
        return Response({'msg': 'Access denied'}, status=403)
    doctor, created = Doctor.objects.get_or_create(user=request.user)
    doctor.specialization = request.data.get('specialization', doctor.specialization)
    doctor.department = request.data.get('department', doctor.department)
    doctor.license_number = request.data.get('license_number', doctor.license_number)
    doctor.available_days = request.data.get('available_days', doctor.available_days)
    doctor.save()
    return Response({'msg': 'Profile updated successfully ✅'})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_analytics(request):
    if not is_doctor(request.user):
        return Response({'msg': 'Access denied'}, status=403)
    try:
        doctor = Doctor.objects.get(user=request.user)

        # Status breakdown
        status_data = Appointment.objects.filter(doctor=doctor).values('status').annotate(
            count=Count('id')
        )

        # Last 7 days
        seven_days_ago = timezone.now() - timedelta(days=7)
        daily_data = Appointment.objects.filter(
            doctor=doctor,
            appointment_date__gte=seven_days_ago
        ).values('appointment_date__date').annotate(
            count=Count('id')
        ).order_by('appointment_date__date')

        # Monthly revenue
        now = timezone.now()
        monthly_rev = Bill.objects.filter(
            appointment__doctor=doctor,
            created_at__month=now.month,
            created_at__year=now.year
        ).aggregate(revenue=Sum('total_amount'))

        # Top patients
        top_patients = Appointment.objects.filter(doctor=doctor).values(
            'patient__user__name'
        ).annotate(visits=Count('id')).order_by('-visits')[:5]

        return Response({
            'statusBreakdown': list(status_data),
            'dailyAppointments': [
                {'date': str(d['appointment_date__date']), 'count': d['count']}
                for d in daily_data
            ],
            'monthlyRevenue': float(monthly_rev['revenue'] or 0),
            'topPatients': [
                {'name': p['patient__user__name'], 'visits': p['visits']}
                for p in top_patients
            ]
        })
    except Doctor.DoesNotExist:
        return Response({})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def search_patients(request):
    if not is_doctor(request.user):
        return Response({'msg': 'Access denied'}, status=403)
    query = request.query_params.get('query', '')
    try:
        doctor = Doctor.objects.get(user=request.user)
        from patients.models import Patient
        patients = Patient.objects.filter(
            appointments__doctor=doctor
        ).filter(
            user__name__icontains=query
        ).distinct().annotate(
            total_visits=Count('appointments')
        )
        data = []
        for p in patients:
            data.append({
                'name': p.user.name,
                'email': p.user.email,
                'phone': p.phone,
                'blood_group': p.blood_group,
                'abha_id': p.abha_id,
                'date_of_birth': p.date_of_birth,
                'total_visits': p.total_visits,
            })
        return Response(data)
    except Doctor.DoesNotExist:
        return Response([])
