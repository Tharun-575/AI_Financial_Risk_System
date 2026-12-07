from django.urls import path

from .views import (
    predict_fraud,
    transaction_history,
    dashboard_stats,
    explain_fraud
)

urlpatterns = [
    path("predict/", predict_fraud, name="predict_fraud"),

    path("history/", transaction_history, name="transaction_history"),

    path("dashboard/", dashboard_stats, name="dashboard_stats"),

    path("explain/", explain_fraud, name="explain_fraud"),
]
