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

from django.conf import settings
from django.conf.urls.static import static

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
