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
