from django.urls import path
from . import views

urlpatterns = [
    path('', views.add_lab_report),
    path('doctor/', views.get_doctor_lab_reports),
    path('patient/', views.get_patient_lab_reports),
    path('staff/orders/', views.get_lab_staff_orders),
    path('staff/order/<int:pk>/schedule/', views.schedule_lab_order),
    path('staff/order/<int:pk>/complete/', views.complete_lab_order),
]
