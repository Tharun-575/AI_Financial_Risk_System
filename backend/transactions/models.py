
from django.db import models


class Transaction(models.Model):

    transaction_amount = models.FloatField()

    fraud_probability = models.FloatField()

    prediction = models.IntegerField()

    transaction_status = models.CharField(max_length=30)

    risk_level = models.CharField(max_length=20)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.transaction_status} - {self.transaction_amount}"

