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
        from decimal import Decimal
        self.total_amount = (
            Decimal(str(self.consultation_fee or 0)) +
            Decimal(str(self.medicine_charges or 0)) +
            Decimal(str(self.lab_charges or 0))
        )
        super().save(*args, **kwargs)

    def __str__(self):
        return f"Bill #{self.id} - {self.patient}"
