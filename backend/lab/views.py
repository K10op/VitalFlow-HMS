from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from django.utils import timezone
from django.utils.dateparse import parse_datetime
from .models import LabReport
from .serializers import LabReportSerializer
from doctors.models import Doctor
from patients.models import Patient

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_lab_report(request):
    if request.user.role != 'doctor':
        return Response({'msg': 'Access denied'}, status=403)
    try:
        doctor = Doctor.objects.get(user=request.user)
        patient = Patient.objects.get(id=request.data.get('patient_id'))
        
        pref_schedule_str = request.data.get('preferred_schedule')
        pref_schedule = parse_datetime(pref_schedule_str) if pref_schedule_str else None
        
        if pref_schedule and timezone.is_naive(pref_schedule):
            pref_schedule = timezone.make_aware(pref_schedule)
        
        report = LabReport.objects.create(
            patient=patient,
            doctor=doctor,
            report_name=request.data.get('report_name'),
            report_type=request.data.get('report_type', ''),
            preferred_schedule=pref_schedule,
            notes=request.data.get('notes', ''),
            status='pending'
        )
        return Response({'msg': 'Lab order requested ✅', 'id': report.id}, status=201)
    except (Doctor.DoesNotExist, Patient.DoesNotExist) as e:
        return Response({'msg': str(e)}, status=404)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_doctor_lab_reports(request):
    if request.user.role != 'doctor':
        return Response({'msg': 'Access denied'}, status=403)
    try:
        doctor = Doctor.objects.get(user=request.user)
        reports = LabReport.objects.filter(doctor=doctor).order_by('-created_at')
        serializer = LabReportSerializer(reports, many=True)
        return Response(serializer.data)
    except Doctor.DoesNotExist:
        return Response([])

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_patient_lab_reports(request):
    if request.user.role != 'patient':
        return Response({'msg': 'Access denied'}, status=403)
    try:
        patient = Patient.objects.get(user=request.user)
        reports = LabReport.objects.filter(patient=patient).order_by('-created_at')
        serializer = LabReportSerializer(reports, many=True)
        return Response(serializer.data)
    except Patient.DoesNotExist:
        return Response([])

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_lab_staff_orders(request):
    if request.user.role != 'lab_staff':
        return Response({'msg': 'Access denied'}, status=403)
    reports = LabReport.objects.all().order_by('-created_at')
    serializer = LabReportSerializer(reports, many=True)
    return Response(serializer.data)

@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def schedule_lab_order(request, pk):
    if request.user.role != 'lab_staff':
        return Response({'msg': 'Access denied'}, status=403)
    try:
        report = LabReport.objects.get(pk=pk)
        conf_schedule_str = request.data.get('confirmed_schedule')
        conf_schedule = parse_datetime(conf_schedule_str) if conf_schedule_str else None
        
        if not conf_schedule:
            return Response({'msg': 'Confirmed schedule is required'}, status=400)
            
        if timezone.is_naive(conf_schedule):
            conf_schedule = timezone.make_aware(conf_schedule)
            
        report.confirmed_schedule = conf_schedule
        report.status = 'scheduled'
        report.save()
        return Response({'msg': 'Lab order scheduled ✅'})
    except LabReport.DoesNotExist:
        return Response({'msg': 'Lab order not found'}, status=404)

@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def complete_lab_order(request, pk):
    if request.user.role != 'lab_staff':
        return Response({'msg': 'Access denied'}, status=403)
    try:
        report = LabReport.objects.get(pk=pk)
        result = request.data.get('result', '')
        report_file = request.FILES.get('report_file')
        
        if not result and not report_file:
            return Response({'msg': 'Result text or report file must be provided'}, status=400)
            
        if result:
            report.result = result
        if report_file:
            report.report_file = report_file
            
        report.status = 'completed'
        report.save()
        return Response({'msg': 'Lab order completed and results uploaded ✅'})
    except LabReport.DoesNotExist:
        return Response({'msg': 'Lab order not found'}, status=404)
