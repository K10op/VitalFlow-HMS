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
    preferred_schedule = models.DateTimeField(null=True, blank=True)
    confirmed_schedule = models.DateTimeField(null=True, blank=True)
    result = models.TextField(blank=True)
    report_file = models.FileField(upload_to='lab_reports/', null=True, blank=True)
    notes = models.TextField(blank=True)
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('scheduled', 'Scheduled'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled')
    ]
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.report_name} - {self.patient}"
