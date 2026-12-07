
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .gemini_service import generate_fraud_explanation

from django.db.models import Count

from .serializers import TransactionSerializer
from .ml_service import predict_transaction
from .models import Transaction


@api_view(["POST"])
def predict_fraud(request):

    serializer = TransactionSerializer(data=request.data)

    if serializer.is_valid():

        transaction_data = serializer.validated_data

        result = predict_transaction(transaction_data)

        # Save prediction into MySQL
        Transaction.objects.create(
            transaction_amount=transaction_data["Amount"],
            fraud_probability=result["fraud_probability"],
            prediction=result["prediction"],
            transaction_status=result["transaction_status"],
            risk_level=result["risk_level"]
        )

        return Response({
            "message": "Prediction completed and saved successfully",
            "result": result
        }, status=status.HTTP_200_OK)

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# Get transaction history
@api_view(["GET"])
def transaction_history(request):

    transactions = Transaction.objects.order_by("-created_at")

    data = []

    for transaction in transactions[:100]:

        data.append({
            "id": transaction.id,
            "amount": transaction.transaction_amount,
            "prediction": transaction.prediction,
            "status": transaction.transaction_status,
            "fraud_probability": transaction.fraud_probability,
            "risk_level": transaction.risk_level,
            "created_at": transaction.created_at
        })

    return Response(data)


# Get dashboard statistics
@api_view(["GET"])
def dashboard_stats(request):

    total = Transaction.objects.count()

    fraud = Transaction.objects.filter(
        prediction=1
    ).count()

    genuine = Transaction.objects.filter(
        prediction=0
    ).count()

    return Response({
        "total_transactions": total,
        "fraud_transactions": fraud,
        "genuine_transactions": genuine
    })


@api_view(["POST"])
def explain_fraud(request):
    prediction = request.data.get("prediction")
    probability = request.data.get("fraud_probability")
    risk_level = request.data.get("risk_level")

    # Validate incoming data
    try:
        prediction = int(prediction)
        probability = float(probability)

        if prediction not in (0, 1):
            raise ValueError

        if not 0 <= probability <= 1:
            raise ValueError

        if risk_level not in ("Low", "Medium", "High"):
            raise ValueError

    except (TypeError, ValueError):
        return Response(
            {"error": "Invalid prediction details."},
            status=400
        )

    try:
        explanation = generate_fraud_explanation(
            prediction,
            probability,
            risk_level
        )

        return Response({
            "explanation": explanation
        })

    except Exception as error:
        print("Gemini API error:", error)
        return Response(
            {"error": "Could not generate AI explanation. Please try again."},
            status=502
        )

