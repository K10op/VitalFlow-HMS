from django.urls import path
from . import views

urlpatterns = [
    path('', views.create_prescription),
    path('doctor/', views.get_doctor_prescriptions),
    path('patient/', views.get_patient_prescriptions),
]
