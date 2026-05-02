from django.urls import path
from . import views

urlpatterns = [
    path('', views.create_bill),
    path('doctor/', views.get_doctor_bills),
    path('patient/', views.get_patient_bills),
    path('<int:pk>/pay/', views.mark_bill_paid),
]
