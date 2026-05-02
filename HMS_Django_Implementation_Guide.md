# 🏥 Hospital Management System — Django Implementation Guide

> **Same project, same UI, same features — just Django (Python) backend + SQLite database**
> Frontend (React) stays 100% identical. Only backend changes.

---

## 📌 What's Changing vs What's Same

| Part | Status | Note |
|---|---|---|
| React Frontend | ✅ Same | Copy from existing project |
| All UI/CSS | ✅ Same | Zero changes |
| All Features | ✅ Same | Lab, Pharmacy, Billing, Admin etc |
| JWT Auth | ✅ Same | Just Django version |
| Offline/PWA | ✅ Same | No changes |
| Browser Notifications | ✅ Same | No changes |
| Backend Language | ❌ Changed | Node.js → **Django (Python)** |
| Database | ❌ Changed | PostgreSQL → **SQLite** |
| Server Port | ❌ Changed | 5000 → **8000** |

---

## 📁 Final Project Structure

```
hms-django/
├── backend/                    ← Django project lives here
│   ├── hms/                    ← Main Django config
│   │   ├── settings.py
│   │   ├── urls.py
│   │   └── wsgi.py
│   ├── users/                  ← Register/Login
│   ├── doctors/                ← Doctor features
│   ├── patients/               ← Patient features
│   ├── appointments/           ← Appointment booking
│   ├── lab/                    ← Lab reports
│   ├── pharmacy/               ← Prescriptions
│   ├── billing/                ← Bills
│   ├── admin_panel/            ← Admin dashboard
│   ├── db.sqlite3              ← Database (auto created)
│   ├── manage.py
│   └── requirements.txt
└── frontend/                   ← React (copy from existing project)
    └── src/
        └── api/
            └── axios.js        ← Only change: port 5000 → 8000
```

---

# ✅ PHASE 1 — Environment Setup

## Step 1.1 — Check Python

Open terminal and run:
```bash
python --version
```

You need Python 3.10 or higher. If not installed:
- Download from https://python.org/downloads
- ⚠️ During install check **"Add Python to PATH"**

## Step 1.2 — Create Project Folder

```bash
mkdir hms-django
cd hms-django
mkdir frontend
```

## Step 1.3 — Create Virtual Environment

```bash
cd hms-django
python -m venv venv
```

Activate it:
```bash
# Windows:
venv\Scripts\activate

# Mac/Linux:
source venv/bin/activate
```

> 💡 You'll see `(venv)` at the start of your terminal. This means virtual environment is active. Always activate it before working.

## Step 1.4 — Install All Required Packages

```bash
pip install django
pip install djangorestframework
pip install djangorestframework-simplejwt
pip install django-cors-headers
pip install Pillow
```

What each does:
| Package | Purpose |
|---|---|
| `django` | Main backend framework (like Express) |
| `djangorestframework` | Build APIs (like Express routes) |
| `djangorestframework-simplejwt` | JWT tokens for login |
| `django-cors-headers` | Allow React to talk to Django |
| `Pillow` | Image processing |

## Step 1.5 — Create Django Project

```bash
cd backend
django-admin startproject hms .
```

> ⚠️ The `.` at the end is important — it creates files in current folder, not a subfolder.

## Step 1.6 — Create All Django Apps

```bash
python manage.py startapp users
python manage.py startapp doctors
python manage.py startapp patients
python manage.py startapp appointments
python manage.py startapp lab
python manage.py startapp pharmacy
python manage.py startapp billing
python manage.py startapp admin_panel
```

## Step 1.7 — Save Requirements File

```bash
pip freeze > requirements.txt
```

---

# ✅ PHASE 2 — Django Configuration

## Step 2.1 — Update `backend/hms/settings.py`

Replace the entire file with:

```python
from pathlib import Path
from datetime import timedelta

BASE_DIR = Path(__file__).resolve().parent.parent

SECRET_KEY = 'your-super-secret-key-change-this-in-production'

DEBUG = True

ALLOWED_HOSTS = ['*']

# All apps registered here
INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',

    # Third party
    'rest_framework',
    'rest_framework_simplejwt',
    'corsheaders',

    # Our apps
    'users',
    'doctors',
    'patients',
    'appointments',
    'lab',
    'pharmacy',
    'billing',
    'admin_panel',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',  # Must be first
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'hms.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'hms.wsgi.application'

# SQLite Database
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}

# Custom User Model
AUTH_USER_MODEL = 'users.User'

# REST Framework settings
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': (
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ),
    'DEFAULT_PERMISSION_CLASSES': (
        'rest_framework.permissions.IsAuthenticated',
    ),
}

# JWT Settings
SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(days=7),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=30),
    'AUTH_HEADER_TYPES': ('Bearer',),
}

# CORS - Allow React frontend
CORS_ALLOWED_ORIGINS = [
    'http://localhost:3000',
]
CORS_ALLOW_ALL_ORIGINS = True

AUTH_PASSWORD_VALIDATORS = [
    {'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
     'OPTIONS': {'min_length': 6}},
]

LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'Asia/Kolkata'
USE_I18N = True
USE_TZ = True

STATIC_URL = 'static/'
DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'
```

## Step 2.2 — Update `backend/hms/urls.py`

```python
from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),

    # All API routes
    path('api/auth/', include('users.urls')),
    path('api/doctor/', include('doctors.urls')),
    path('api/patient/', include('patients.urls')),
    path('api/lab/', include('lab.urls')),
    path('api/pharmacy/', include('pharmacy.urls')),
    path('api/billing/', include('billing.urls')),
    path('api/admin/', include('admin_panel.urls')),
]
```

---

# ✅ PHASE 3 — Database Models

> 💡 In Django you write Python classes instead of SQL. Django auto-creates the SQLite tables.

## Step 3.1 — User Model (`users/models.py`)

```python
from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    ROLE_CHOICES = [
        ('doctor', 'Doctor'),
        ('patient', 'Patient'),
        ('admin', 'Admin'),
    ]
    name = models.CharField(max_length=100)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='patient')
    email = models.EmailField(unique=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username', 'name']

    def __str__(self):
        return f"{self.name} ({self.role})"
```

## Step 3.2 — Doctor Model (`doctors/models.py`)

```python
from django.db import models
from django.conf import settings

class Doctor(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='doctor_profile'
    )
    specialization = models.CharField(max_length=100, blank=True)
    department = models.CharField(max_length=100, blank=True)
    license_number = models.CharField(max_length=50, blank=True)
    available_days = models.JSONField(default=list, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Dr. {self.user.name}"
```

## Step 3.3 — Patient Model (`patients/models.py`)

```python
from django.db import models
from django.conf import settings

class Patient(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='patient_profile'
    )
    abha_id = models.CharField(max_length=50, blank=True)
    date_of_birth = models.DateField(null=True, blank=True)
    blood_group = models.CharField(max_length=5, blank=True)
    phone = models.CharField(max_length=15, blank=True)
    address = models.TextField(blank=True)
    emergency_contact = models.CharField(max_length=100, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.user.name
```

## Step 3.4 — Appointment Model (`appointments/models.py`)

```python
from django.db import models

class Appointment(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]
    patient = models.ForeignKey(
        'patients.Patient', on_delete=models.CASCADE,
        related_name='appointments'
    )
    doctor = models.ForeignKey(
        'doctors.Doctor', on_delete=models.CASCADE,
        related_name='appointments'
    )
    appointment_date = models.DateTimeField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.patient} with {self.doctor} on {self.appointment_date}"
```

## Step 3.5 — Lab Report Model (`lab/models.py`)

```python
from django.db import models

class LabReport(models.Model):
    patient = models.ForeignKey(
        'patients.Patient', on_delete=models.CASCADE,
        related_name='lab_reports'
    )
    doctor = models.ForeignKey(
        'doctors.Doctor', on_delete=models.CASCADE,
        related_name='lab_reports'
    )
    report_name = models.CharField(max_length=200)
    report_type = models.CharField(max_length=100, blank=True)
    result = models.TextField(blank=True)
    notes = models.TextField(blank=True)
    status = models.CharField(max_length=20, default='completed')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.report_name} - {self.patient}"
```

## Step 3.6 — Pharmacy Models (`pharmacy/models.py`)

```python
from django.db import models

class Prescription(models.Model):
    appointment = models.ForeignKey(
        'appointments.Appointment', on_delete=models.CASCADE,
        related_name='prescriptions'
    )
    patient = models.ForeignKey(
        'patients.Patient', on_delete=models.CASCADE,
        related_name='prescriptions'
    )
    doctor = models.ForeignKey(
        'doctors.Doctor', on_delete=models.CASCADE,
        related_name='prescriptions'
    )
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Prescription for {self.patient} by {self.doctor}"


class PrescriptionMedicine(models.Model):
    prescription = models.ForeignKey(
        Prescription, on_delete=models.CASCADE,
        related_name='medicines'
    )
    medicine_name = models.CharField(max_length=200)
    dosage = models.CharField(max_length=100, blank=True)
    frequency = models.CharField(max_length=100, blank=True)
    duration = models.CharField(max_length=100, blank=True)
    instructions = models.TextField(blank=True)

    def __str__(self):
        return self.medicine_name
```

## Step 3.7 — Bill Model (`billing/models.py`)

```python
from django.db import models

class Bill(models.Model):
    STATUS_CHOICES = [
        ('unpaid', 'Unpaid'),
        ('paid', 'Paid'),
    ]
    patient = models.ForeignKey(
        'patients.Patient', on_delete=models.CASCADE,
        related_name='bills'
    )
    appointment = models.ForeignKey(
        'appointments.Appointment', on_delete=models.CASCADE,
        related_name='bills'
    )
    consultation_fee = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    medicine_charges = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    lab_charges = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    total_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='unpaid')
    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        # Auto calculate total
        self.total_amount = (
            self.consultation_fee +
            self.medicine_charges +
            self.lab_charges
        )
        super().save(*args, **kwargs)

    def __str__(self):
        return f"Bill #{self.id} - {self.patient}"
```

## Step 3.8 — Run Migrations (Create Database Tables)

```bash
python manage.py makemigrations
python manage.py migrate
```

You'll see Django creating all tables in `db.sqlite3` automatically.

---

# ✅ PHASE 4 — Serializers

> 💡 Serializers convert Python objects to JSON (and back). Like how Node.js returned `res.json()`.

## Step 4.1 — User Serializers (`users/serializers.py`)

```python
from rest_framework import serializers
from django.contrib.auth import get_user_model
from rest_framework_simplejwt.tokens import RefreshToken

User = get_user_model()

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ['name', 'email', 'password', 'role']

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['email'],
            email=validated_data['email'],
            name=validated_data['name'],
            password=validated_data['password'],
            role=validated_data.get('role', 'patient'),
        )
        return user


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'name', 'email', 'role']


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField()
```

## Step 4.2 — Doctor Serializers (`doctors/serializers.py`)

```python
from rest_framework import serializers
from .models import Doctor

class DoctorProfileSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source='user.name', read_only=True)
    email = serializers.CharField(source='user.email', read_only=True)

    class Meta:
        model = Doctor
        fields = [
            'id', 'name', 'email', 'specialization',
            'department', 'license_number', 'available_days'
        ]
```

## Step 4.3 — Patient Serializers (`patients/serializers.py`)

```python
from rest_framework import serializers
from .models import Patient

class PatientProfileSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source='user.name', read_only=True)
    email = serializers.CharField(source='user.email', read_only=True)

    class Meta:
        model = Patient
        fields = [
            'id', 'name', 'email', 'abha_id',
            'date_of_birth', 'blood_group',
            'phone', 'address', 'emergency_contact'
        ]
```

## Step 4.4 — Appointment Serializers (`appointments/serializers.py`)

```python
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
```

## Step 4.5 — Lab Serializers (`lab/serializers.py`)

```python
from rest_framework import serializers
from .models import LabReport

class LabReportSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.user.name', read_only=True)
    doctor_name = serializers.CharField(source='doctor.user.name', read_only=True)

    class Meta:
        model = LabReport
        fields = [
            'id', 'report_name', 'report_type', 'result',
            'notes', 'status', 'created_at',
            'patient_name', 'doctor_name'
        ]
```

## Step 4.6 — Pharmacy Serializers (`pharmacy/serializers.py`)

```python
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
```

## Step 4.7 — Billing Serializers (`billing/serializers.py`)

```python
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
```

---

# ✅ PHASE 5 — Views (Controllers)

> 💡 Views in Django = Controllers in Node.js. They handle the logic.

## Step 5.1 — Auth Views (`users/views.py`)

```python
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth import get_user_model, authenticate
from rest_framework_simplejwt.tokens import RefreshToken
from .serializers import RegisterSerializer, UserSerializer

User = get_user_model()

def get_tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    return str(refresh.access_token)


@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        token = get_tokens_for_user(user)
        return Response({
            'token': token,
            'user': UserSerializer(user).data
        }, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    email = request.data.get('email')
    password = request.data.get('password')

    try:
        user = User.objects.get(email=email)
    except User.DoesNotExist:
        return Response({'msg': 'Invalid credentials'}, status=status.HTTP_400_BAD_REQUEST)

    user = authenticate(username=user.username, password=password)
    if not user:
        return Response({'msg': 'Invalid credentials'}, status=status.HTTP_400_BAD_REQUEST)

    token = get_tokens_for_user(user)
    return Response({
        'token': token,
        'user': UserSerializer(user).data
    })
```

## Step 5.2 — Doctor Views (`doctors/views.py`)

```python
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from django.db.models import Count, Sum
from django.utils import timezone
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
        seven_days_ago = timezone.now() - timezone.timedelta(days=7)
        daily_data = Appointment.objects.filter(
            doctor=doctor,
            appointment_date__gte=seven_days_ago
        ).extra(select={'date': 'date(appointment_date)'}).values('date').annotate(
            count=Count('id')
        ).order_by('date')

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
            'dailyAppointments': list(daily_data),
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
```

## Step 5.3 — Patient Views (`patients/views.py`)

```python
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
    if appt_dt and appt_dt <= timezone.now():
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
```

## Step 5.4 — Lab Views (`lab/views.py`)

```python
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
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
        report = LabReport.objects.create(
            patient=patient,
            doctor=doctor,
            report_name=request.data.get('report_name'),
            report_type=request.data.get('report_type', ''),
            result=request.data.get('result', ''),
            notes=request.data.get('notes', ''),
            status='completed'
        )
        return Response({'msg': 'Lab report added ✅', 'id': report.id}, status=201)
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
```

## Step 5.5 — Pharmacy Views (`pharmacy/views.py`)

```python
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
```

## Step 5.6 — Billing Views (`billing/views.py`)

```python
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
        bill = Bill.objects.create(
            patient=patient,
            appointment=appointment,
            consultation_fee=request.data.get('consultation_fee', 0),
            medicine_charges=request.data.get('medicine_charges', 0),
            lab_charges=request.data.get('lab_charges', 0),
        )
        return Response({'msg': 'Bill created ✅', 'id': bill.id}, status=201)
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
        return Response({'msg': 'Bill marked as paid ✅'})
    except Bill.DoesNotExist:
        return Response({'msg': 'Bill not found'}, status=404)
```

## Step 5.7 — Admin Views (`admin_panel/views.py`)

```python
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
        import calendar
        monthly_revenue.append({
            'month': calendar.month_abbr[month],
            'revenue': float(rev)
        })

    appts_by_status = Appointment.objects.values('status').annotate(
        count=Count('id')
    )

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
        return Response({'msg': 'User deleted successfully ✅'})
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
```

---

# ✅ PHASE 6 — URL Routes

## Step 6.1 — Auth URLs (`users/urls.py`)

```python
from django.urls import path
from . import views

urlpatterns = [
    path('register/', views.register),
    path('login/', views.login),
]
```

## Step 6.2 — Doctor URLs (`doctors/urls.py`)

```python
from django.urls import path
from . import views

urlpatterns = [
    path('dashboard/', views.get_dashboard),
    path('appointments/', views.get_appointments),
    path('appointments/<int:pk>/', views.update_appointment),
    path('profile/', views.get_profile),
    path('profile/update/', views.update_profile),
    path('analytics/', views.get_analytics),
    path('search-patients/', views.search_patients),
]
```

## Step 6.3 — Patient URLs (`patients/urls.py`)

```python
from django.urls import path
from . import views

urlpatterns = [
    path('dashboard/', views.get_dashboard),
    path('profile/', views.get_profile),
    path('profile/update/', views.update_profile),
    path('appointments/', views.get_my_appointments),
    path('appointments/book/', views.book_appointment),
    path('appointments/<int:pk>/cancel/', views.cancel_appointment),
    path('doctors/', views.get_all_doctors),
]
```

## Step 6.4 — Lab URLs (`lab/urls.py`)

```python
from django.urls import path
from . import views

urlpatterns = [
    path('', views.add_lab_report),
    path('doctor/', views.get_doctor_lab_reports),
    path('patient/', views.get_patient_lab_reports),
]
```

## Step 6.5 — Pharmacy URLs (`pharmacy/urls.py`)

```python
from django.urls import path
from . import views

urlpatterns = [
    path('', views.create_prescription),
    path('doctor/', views.get_doctor_prescriptions),
    path('patient/', views.get_patient_prescriptions),
]
```

## Step 6.6 — Billing URLs (`billing/urls.py`)

```python
from django.urls import path
from . import views

urlpatterns = [
    path('', views.create_bill),
    path('doctor/', views.get_doctor_bills),
    path('patient/', views.get_patient_bills),
    path('<int:pk>/pay/', views.mark_bill_paid),
]
```

## Step 6.7 — Admin URLs (`admin_panel/urls.py`)

```python
from django.urls import path
from . import views

urlpatterns = [
    path('stats/', views.get_stats),
    path('users/', views.get_all_users),
    path('users/<int:pk>/', views.delete_user),
    path('doctors/', views.get_all_doctors),
    path('patients/', views.get_all_patients),
    path('bills/', views.get_all_bills),
]
```

---

# ✅ PHASE 7 — Register Apps (Important Step)

Each app needs an `apps.py`. Django auto creates these, but you need to make sure each app's `AppConfig` is correct.

For each app, open its `apps.py` and verify it matches:

**`users/apps.py`**
```python
from django.apps import AppConfig

class UsersConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'users'
```

Same pattern for `doctors`, `patients`, `appointments`, `lab`, `pharmacy`, `billing`, `admin_panel`.

---

# ✅ PHASE 8 — Run & Test Backend

## Step 8.1 — Apply Migrations

```bash
python manage.py makemigrations users
python manage.py makemigrations doctors
python manage.py makemigrations patients
python manage.py makemigrations appointments
python manage.py makemigrations lab
python manage.py makemigrations pharmacy
python manage.py makemigrations billing
python manage.py makemigrations admin_panel
python manage.py migrate
```

## Step 8.2 — Create Admin User

```bash
python manage.py shell
```

Inside the shell paste:
```python
from users.models import User
User.objects.create_superuser(
    username='admin@hms.com',
    email='admin@hms.com',
    password='admin123',
    name='Hospital Admin',
    role='admin'
)
exit()
```

## Step 8.3 — Run Django Server

```bash
python manage.py runserver
```

You'll see:
```
Starting development server at http://127.0.0.1:8000/
```

## Step 8.4 — Test APIs in Postman

Test these endpoints:
```
POST http://localhost:8000/api/auth/register/
POST http://localhost:8000/api/auth/login/
GET  http://localhost:8000/api/doctor/dashboard/   (with Bearer token)
GET  http://localhost:8000/api/patient/profile/    (with Bearer token)
```

---

# ✅ PHASE 9 — Frontend Setup

## Step 9.1 — Copy React Project

Copy your entire existing `frontend` folder into `hms-django/frontend/`.

Everything stays exactly the same EXCEPT one file.

## Step 9.2 — Update Only `src/api/axios.js`

Change port from `5000` to `8000`:

```javascript
import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8000/api',  // ← only change
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('hms_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default API;
```

## Step 9.3 — Update Patient Dashboard API Calls

In `PatientDashboard.jsx` the booking and profile update URLs need slight changes because Django URL patterns end with `/`:

```javascript
// Booking
await API.post('/patient/appointments/book/', bookingData);

// Profile update
await API.put('/patient/profile/update/', profileData);

// Cancel
await API.put(`/patient/appointments/${id}/cancel/`, {});
```

## Step 9.4 — Update Doctor Dashboard API Calls

```javascript
// Profile update
await API.put('/doctor/profile/update/', profileData);
```

## Step 9.5 — Start Frontend

```bash
cd frontend
npm start
```

---

# ✅ PHASE 10 — Running Both Together

## Terminal 1 — Backend (Django):
```bash
cd hms-django/backend
venv\Scripts\activate    # Windows
python manage.py runserver
```

You should see:
```
Django version 4.x running at http://127.0.0.1:8000/ ✅
```

## Terminal 2 — Frontend (React):
```bash
cd hms-django/frontend
npm start
```

Browser opens at `http://localhost:3000` ✅

---

# ✅ PHASE 11 — Security Hardening

## Step 11.1 — Install Security Packages

```bash
pip install django-ratelimit
```

## Step 11.2 — Add Rate Limiting to Auth Views

Update `users/views.py` login function:

```python
from django_ratelimit.decorators import ratelimit

@ratelimit(key='ip', rate='10/15m', method='POST', block=True)
@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    # existing login code
```

## Step 11.3 — Update `settings.py` for Production Security

Add these at the bottom of `settings.py`:

```python
# Security headers
SECURE_BROWSER_XSS_FILTER = True
SECURE_CONTENT_TYPE_NOSNIFF = True
X_FRAME_OPTIONS = 'DENY'

# Password validation
AUTH_PASSWORD_VALIDATORS = [
    {'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
     'OPTIONS': {'min_length': 6}},
    {'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator'},
]
```

---

# ✅ PHASE 12 — Deployment

## Step 12.1 — Install Deployment Packages

```bash
pip install gunicorn whitenoise
pip freeze > requirements.txt
```

## Step 12.2 — Update `settings.py` for Production

```python
import os

DEBUG = False
ALLOWED_HOSTS = ['yourdomain.com', 'your-ec2-ip']

# Static files
MIDDLEWARE.insert(1, 'whitenoise.middleware.WhiteNoiseMiddleware')
STATIC_ROOT = os.path.join(BASE_DIR, 'staticfiles')
STATICFILES_STORAGE = 'whitenoise.storage.CompressedManifestStaticFilesStorage'
```

## Step 12.3 — Deploy Backend (Railway — easiest)

1. Create account at railway.app
2. Connect GitHub repo
3. Set start command: `gunicorn hms.wsgi:application`
4. Add environment variables from settings
5. Deploy!

## Step 12.4 — Deploy Frontend (Vercel)

1. Push frontend to GitHub
2. Go to vercel.com → Import
3. Set environment variable:
   ```
   REACT_APP_API_URL=https://your-railway-backend-url/api
   ```
4. Update `axios.js`:
   ```javascript
   baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8000/api'
   ```
5. Deploy!

---

# 📋 Complete Checklist

## Phase 1 — Setup
- [ ] Python 3.10+ installed
- [ ] Virtual environment created and activated
- [ ] All pip packages installed
- [ ] Django project created
- [ ] All 8 apps created

## Phase 2 — Config
- [ ] `settings.py` updated
- [ ] `urls.py` updated with all routes

## Phase 3-4 — Models & Serializers
- [ ] User model created
- [ ] Doctor model created
- [ ] Patient model created
- [ ] Appointment model created
- [ ] Lab, Pharmacy, Billing models created
- [ ] All serializers created

## Phase 5-6 — Views & URLs
- [ ] Auth views (register/login)
- [ ] Doctor views + URLs
- [ ] Patient views + URLs
- [ ] Lab, Pharmacy, Billing views + URLs
- [ ] Admin views + URLs

## Phase 7-8 — Run & Test
- [ ] All migrations applied
- [ ] Admin user created
- [ ] Django server running on port 8000
- [ ] APIs tested in Postman

## Phase 9 — Frontend
- [ ] React project copied
- [ ] axios.js port changed to 8000
- [ ] URL paths updated with trailing slash /
- [ ] Frontend running on port 3000

## Phase 10 — Integration Test
- [ ] Register as doctor works
- [ ] Register as patient works
- [ ] Login redirects correctly
- [ ] Doctor dashboard loads
- [ ] Patient can book appointment
- [ ] Lab reports work
- [ ] Pharmacy works
- [ ] Billing works
- [ ] Admin dashboard works

## Phase 11-12 — Production
- [ ] Security headers added
- [ ] Rate limiting on login
- [ ] Deployed to Railway + Vercel

---

# 🚨 Key Differences from Node.js Version

| Thing | Node.js | Django |
|---|---|---|
| Start server | `nodemon server.js` | `python manage.py runserver` |
| Port | 5000 | 8000 |
| Routes | `routes/*.js` | `urls.py` in each app |
| Logic | `controllers/*.js` | `views.py` in each app |
| Database queries | Raw SQL with `pg` | Django ORM (Python) |
| Create tables | Manual SQL | `python manage.py migrate` |
| URL pattern | `/api/patient/appointments` | `/api/patient/appointments/` (trailing slash!) |
| Install packages | `npm install` | `pip install` |
| Package file | `package.json` | `requirements.txt` |

---

*HMS — Django + SQLite + React*
*Indian Public Hospital Management System*
*ABDM/ABHA Compliant | NABH Standards*
