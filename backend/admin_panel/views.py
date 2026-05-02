from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from django.db.models import Count, Sum
from django.utils import timezone
from appointments.models import Appointment
from billing.models import Bill
from doctors.models import Doctor
from patients.models import Patient
import calendar

User = get_user_model()


def is_admin(user):
    return user.role == 'admin'


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_stats(request):
    if not is_admin(request.user):
        return Response({'msg': 'Access denied'}, status=403)

    total_patients = User.objects.filter(role='patient').count()
    total_doctors = User.objects.filter(role='doctor').count()
    total_appointments = Appointment.objects.count()
    total_revenue = Bill.objects.filter(status='paid').aggregate(
        total=Sum('total_amount')
    )['total'] or 0

    recent_appts = Appointment.objects.select_related(
        'patient__user', 'doctor__user'
    ).order_by('-created_at')[:10]

    dept_stats = Doctor.objects.exclude(department='').values('department').annotate(
        doctor_count=Count('id')
    ).order_by('-doctor_count')

    now = timezone.now()
    monthly_revenue = []
    for i in range(5, -1, -1):
        month = now.month - i
        year = now.year
        if month <= 0:
            month += 12
            year -= 1
        rev = Bill.objects.filter(
            status='paid',
            created_at__month=month,
            created_at__year=year
        ).aggregate(revenue=Sum('total_amount'))['revenue'] or 0
        monthly_revenue.append({
            'month': calendar.month_abbr[month],
            'revenue': float(rev)
        })

    appts_by_status = Appointment.objects.values('status').annotate(count=Count('id'))

    return Response({
        'totalPatients': total_patients,
        'totalDoctors': total_doctors,
        'totalAppointments': total_appointments,
        'totalRevenue': float(total_revenue),
        'recentAppointments': [
            {
                'id': a.id,
                'patient_name': a.patient.user.name,
                'doctor_name': a.doctor.user.name,
                'appointment_date': a.appointment_date,
                'status': a.status
            }
            for a in recent_appts
        ],
        'departmentStats': list(dept_stats),
        'monthlyRevenue': monthly_revenue,
        'appointmentsByStatus': [
            {'status': a['status'], 'count': a['count']}
            for a in appts_by_status
        ]
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_all_users(request):
    if not is_admin(request.user):
        return Response({'msg': 'Access denied'}, status=403)
    users = User.objects.all().order_by('-date_joined')
    data = [
        {
            'id': u.id, 'name': u.name,
            'email': u.email, 'role': u.role,
            'created_at': u.date_joined
        }
        for u in users
    ]
    return Response(data)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_user(request, pk):
    if not is_admin(request.user):
        return Response({'msg': 'Access denied'}, status=403)
    try:
        user = User.objects.get(pk=pk)
        if user.role == 'admin':
            return Response({'msg': 'Cannot delete admin user'}, status=400)
        user.delete()
        return Response({'msg': 'User deleted successfully'})
    except User.DoesNotExist:
        return Response({'msg': 'User not found'}, status=404)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_all_doctors(request):
    if not is_admin(request.user):
        return Response({'msg': 'Access denied'}, status=403)
    doctors = Doctor.objects.select_related('user').annotate(
        total_appointments=Count('appointments')
    )
    data = [
        {
            'id': d.user.id, 'name': d.user.name,
            'email': d.user.email, 'created_at': d.user.date_joined,
            'specialization': d.specialization, 'department': d.department,
            'license_number': d.license_number,
            'total_appointments': d.total_appointments
        }
        for d in doctors
    ]
    return Response(data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_all_patients(request):
    if not is_admin(request.user):
        return Response({'msg': 'Access denied'}, status=403)
    patients = Patient.objects.select_related('user').annotate(
        total_appointments=Count('appointments')
    )
    data = [
        {
            'id': p.user.id, 'name': p.user.name,
            'email': p.user.email, 'created_at': p.user.date_joined,
            'abha_id': p.abha_id, 'blood_group': p.blood_group,
            'phone': p.phone, 'total_appointments': p.total_appointments
        }
        for p in patients
    ]
    return Response(data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_all_bills(request):
    if not is_admin(request.user):
        return Response({'msg': 'Access denied'}, status=403)
    bills = Bill.objects.select_related(
        'patient__user', 'appointment__doctor__user'
    ).order_by('-created_at')
    from billing.serializers import BillSerializer
    serializer = BillSerializer(bills, many=True)
    return Response(serializer.data)
