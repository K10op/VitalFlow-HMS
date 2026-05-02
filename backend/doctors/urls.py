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
