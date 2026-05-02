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
